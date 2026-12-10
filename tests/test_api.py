from io import BytesIO
import json
from types import SimpleNamespace
from unittest.mock import AsyncMock

from fastapi.testclient import TestClient
import httpx
from PIL import Image
import pytest

from backend.config import Settings, get_settings
from backend.main import app
from backend.services.rate_limit import rate_limiter
from backend.services.weather_service import plan_cache


def make_test_settings(**overrides) -> Settings:
    defaults = {
        "groq_api_key": "test-groq-key",
        "gemini_api_key": "test-gemini-key",
        "groq_model": "openai/gpt-oss-120b",
        "gemini_model": "gemini-3.5-flash",
        "request_timeout_seconds": 15.0,
        "max_chat_length": 200,
        "max_upload_mb": 5,
        "max_image_dim": 1024,
        "weather_cache_seconds": 600,
        "rate_limit_requests": 30,
        "rate_limit_window_seconds": 60,
    }
    defaults.update(overrides)
    return Settings(**defaults)


def make_image_bytes(
    fmt: str = "JPEG",
    size: tuple[int, int] = (1600, 1200),
    with_exif: bool = False,
) -> bytes:
    img = Image.new("RGB", size, color=(34, 120, 48))
    buf = BytesIO()
    if with_exif and fmt == "JPEG":
        exif = Image.Exif()
        exif[0x010F] = "TestCamera"
        img.save(buf, format=fmt, exif=exif.tobytes())
    else:
        img.save(buf, format=fmt)
    return buf.getvalue()


@pytest.fixture(autouse=True)
def reset_state():
    rate_limiter.reset()
    plan_cache.clear()
    app.dependency_overrides[get_settings] = lambda: make_test_settings()
    yield
    app.dependency_overrides.clear()
    rate_limiter.reset()
    plan_cache.clear()


def test_health_and_frontend_serving():
    with TestClient(app) as client:
        res = client.get("/api/health")
        assert res.status_code == 200
        assert res.json() == {"status": "ok"}

        home = client.get("/")
        assert home.status_code == 200
        assert "AgriVeda" in home.text


def test_chat_success_and_language_detection(monkeypatch):
    captured = {}

    async def fake_create(**kwargs):
        captured.update(kwargs)
        payload = {
            "headline": "Wait until morning",
            "answer": "Avoid spraying if rain is expected soon. Ask an agriculture officer for local advice.",
        }
        return SimpleNamespace(
            choices=[SimpleNamespace(message=SimpleNamespace(content=json.dumps(payload)))]
        )

    fake_client = SimpleNamespace(
        chat=SimpleNamespace(completions=SimpleNamespace(create=AsyncMock(side_effect=fake_create)))
    )
    monkeypatch.setattr("backend.services.groq_service.build_groq_client", lambda s: fake_client)

    with TestClient(app) as client:
        res = client.post("/api/chat", json={"message": "Should I spray my tomato crop?"})
        assert res.status_code == 200
        data = res.json()
        assert data["headline"] == "Wait until morning"
        assert "agriculture officer" in data["answer"]
        assert data["language"] == "en"
        assert captured["model"] == "openai/gpt-oss-120b"

        res_te = client.post("/api/chat", json={"message": "టమాటా ఆకులపై మచ్చలు ఉన్నాయి"})
        assert res_te.status_code == 200
        assert res_te.json()["language"] == "te"


def test_chat_bad_input_and_api_failures(monkeypatch):
    with TestClient(app) as client:
        empty = client.post("/api/chat", json={"message": "   "})
        assert empty.status_code == 400
        assert "question" in empty.json()["detail"].lower()

        too_long = client.post("/api/chat", json={"message": "అ" * 201})
        assert too_long.status_code == 400
        assert "200" in too_long.json()["detail"]

    failing_client = SimpleNamespace(
        chat=SimpleNamespace(
            completions=SimpleNamespace(create=AsyncMock(side_effect=RuntimeError("Groq down")))
        )
    )
    monkeypatch.setattr("backend.services.groq_service.build_groq_client", lambda s: failing_client)
    with TestClient(app) as client:
        err = client.post("/api/chat", json={"message": "When to water cotton?"})
        assert err.status_code == 502
        assert "detail" in err.json()

    timeout_client = SimpleNamespace(
        chat=SimpleNamespace(
            completions=SimpleNamespace(create=AsyncMock(side_effect=TimeoutError()))
        )
    )
    monkeypatch.setattr("backend.services.groq_service.build_groq_client", lambda s: timeout_client)
    with TestClient(app) as client:
        err = client.post("/api/chat", json={"message": "When to water cotton?"})
        assert err.status_code == 504


def test_scan_resizes_strips_metadata_and_returns_two_steps(monkeypatch):
    seen_bytes = {}

    async def fake_generate_content(**kwargs):
        part = kwargs["contents"][1]
        raw = part.inline_data.data
        seen_bytes["raw"] = raw
        seen_bytes["model"] = kwargs["model"]
        return SimpleNamespace(
            text=json.dumps(
                {
                    "is_plant_leaf": True,
                    "problem": "Early blight",
                    "confidence": "medium",
                    "steps": [
                        "Remove heavily spotted lower leaves safely.",
                        "Ask an agriculture officer before spraying.",
                    ],
                    "not_sure": False,
                }
            )
        )

    fake_gemini = SimpleNamespace(
        aio=SimpleNamespace(
            models=SimpleNamespace(generate_content=AsyncMock(side_effect=fake_generate_content))
        )
    )
    monkeypatch.setattr("backend.services.gemini_service.build_gemini_client", lambda s: fake_gemini)

    large_with_exif = make_image_bytes(fmt="JPEG", size=(1600, 1200), with_exif=True)
    with TestClient(app) as client:
        res = client.post(
            "/api/scan",
            files={"image": ("leaf.jpg", large_with_exif, "image/jpeg")},
            data={"lang": "en"},
        )
        assert res.status_code == 200
        body = res.json()
        assert body["is_plant_leaf"] is True
        assert body["problem"] == "Early blight"
        assert body["confidence"] == "medium"
        assert len(body["steps"]) == 2
        assert seen_bytes["model"] == "gemini-3.5-flash"

        with Image.open(BytesIO(seen_bytes["raw"])) as processed:
            assert max(processed.size) <= 1024
            assert "exif" not in processed.info


def test_scan_bad_inputs_and_gemini_failure(monkeypatch):
    with TestClient(app) as client:
        bad_type = client.post(
            "/api/scan",
            files={"image": ("notes.txt", b"not an image", "text/plain")},
        )
        assert bad_type.status_code == 400

        oversized = client.post(
            "/api/scan",
            files={"image": ("huge.jpg", b"x" * (5 * 1024 * 1024 + 10), "image/jpeg")},
        )
        assert oversized.status_code == 413

    failing_gemini = SimpleNamespace(
        aio=SimpleNamespace(
            models=SimpleNamespace(generate_content=AsyncMock(side_effect=RuntimeError("Gemini down")))
        )
    )
    monkeypatch.setattr("backend.services.gemini_service.build_gemini_client", lambda s: failing_gemini)

    png_bytes = make_image_bytes(fmt="PNG", size=(400, 300))
    with TestClient(app) as client:
        err = client.post(
            "/api/scan",
            files={"image": ("leaf.png", png_bytes, "image/png")},
        )
        assert err.status_code == 502


def test_plan_weather_cache_and_fallback(monkeypatch):
    weather_calls = {"count": 0}
    groq_calls = {"count": 0}

    async def fake_fetch(lat, lon, lang, settings, http_client=None):
        weather_calls["count"] += 1
        return {
            "temp_c": 31,
            "condition": "Partly cloudy",
            "rain_pct": 45,
            "humidity_pct": 72,
            "wind_kmh": 14,
        }

    async def fake_actions(weather, location_label, language, settings, client=None):
        groq_calls["count"] += 1
        return [
            {"title": "Check soil moisture", "reason": "Moderate humidity and mild wind today"},
            {"title": "Hold foliar spray", "reason": "Moderate rain chance could reduce effect"},
            {"title": "Inspect lower leaves", "reason": "Warm humid air favors leaf spots"},
        ]

    monkeypatch.setattr("backend.routes.plan.fetch_current_weather", fake_fetch)
    monkeypatch.setattr("backend.routes.plan.generate_weather_actions", fake_actions)

    with TestClient(app) as client:
        res_fallback = client.get("/api/plan")
        assert res_fallback.status_code == 200
        body = res_fallback.json()
        assert body["location"] == "Vijayawada"
        assert body["is_fallback_location"] is True
        assert body["weather"]["temp_c"] == 31
        assert len(body["actions"]) == 3
        assert weather_calls["count"] == 1
        assert groq_calls["count"] == 1

        # Second call hits 10-minute cache
        res_cached = client.get("/api/plan")
        assert res_cached.status_code == 200
        assert weather_calls["count"] == 1
        assert groq_calls["count"] == 1

        # Explicit browser location labels "Your location"
        res_geo = client.get("/api/plan?lat=17.38&lon=78.48")
        assert res_geo.status_code == 200
        assert res_geo.json()["location"] == "Your location"
        assert res_geo.json()["is_fallback_location"] is False


def test_plan_bad_inputs_and_open_meteo_failure(monkeypatch):
    with TestClient(app) as client:
        partial = client.get("/api/plan?lat=16.5")
        assert partial.status_code == 400

        out_of_range = client.get("/api/plan?lat=120&lon=80")
        assert out_of_range.status_code == 400

    class FailingAsyncClient:
        def __init__(self, *args, **kwargs):
            pass

        async def __aenter__(self):
            return self

        async def __aexit__(self, *args):
            return False

        async def get(self, *args, **kwargs):
            raise httpx.ConnectError("Open-Meteo unreachable")

    monkeypatch.setattr("backend.services.weather_service.httpx.AsyncClient", FailingAsyncClient)
    with TestClient(app) as client:
        err = client.get("/api/plan?lat=16.5&lon=80.6")
        assert err.status_code == 502
        assert "detail" in err.json()


def test_plan_open_meteo_and_groq_integration_mocked(monkeypatch):
    open_meteo_payload = {
        "current": {
            "time": "2026-12-10T14:00",
            "temperature_2m": 28.6,
            "relative_humidity_2m": 74,
            "wind_speed_10m": 11.4,
            "weather_code": 61,
        },
        "hourly": {
            "time": ["2026-12-10T13:00", "2026-12-10T14:00"],
            "precipitation_probability": [40, 65],
        },
    }

    class MockAsyncClient:
        def __init__(self, *args, **kwargs):
            pass

        async def __aenter__(self):
            return self

        async def __aexit__(self, *args):
            return False

        async def get(self, url, params=None, **kwargs):
            req = httpx.Request("GET", url, params=params)
            return httpx.Response(200, json=open_meteo_payload, request=req)

    async def fake_groq_actions(**kwargs):
        payload = {
            "actions": [
                {"title": "Hold spraying today", "reason": "Rain chance is high right now"},
                {"title": "Check field drains", "reason": "Light rain expected with high humidity"},
                {"title": "Inspect lower leaves", "reason": "Humid conditions increase fungal spot risk"},
            ]
        }
        return SimpleNamespace(
            choices=[SimpleNamespace(message=SimpleNamespace(content=json.dumps(payload)))]
        )

    fake_client = SimpleNamespace(
        chat=SimpleNamespace(completions=SimpleNamespace(create=AsyncMock(side_effect=fake_groq_actions)))
    )
    monkeypatch.setattr("backend.services.weather_service.httpx.AsyncClient", MockAsyncClient)
    monkeypatch.setattr("backend.services.groq_service.build_groq_client", lambda s: fake_client)

    with TestClient(app) as client:
        res = client.get("/api/plan?lat=16.5&lon=80.6&lang=en")
        assert res.status_code == 200
        body = res.json()
        assert body["location"] == "Your location"
        assert body["weather"] == {
            "temp_c": 29,
            "condition": "Light rain",
            "rain_pct": 65,
            "humidity_pct": 74,
            "wind_kmh": 11,
        }
        assert len(body["actions"]) == 3


def test_scan_webp_and_not_a_leaf_unclear(monkeypatch):
    async def fake_not_leaf(**kwargs):
        return SimpleNamespace(
            text=json.dumps(
                {
                    "is_plant_leaf": False,
                    "problem": "Not a plant leaf",
                    "confidence": "low",
                    "steps": [
                        "Take a clear daylight photo of one plant leaf.",
                        "Ask an agriculture officer if symptoms continue.",
                    ],
                    "not_sure": True,
                }
            )
        )

    fake_gemini = SimpleNamespace(
        aio=SimpleNamespace(
            models=SimpleNamespace(generate_content=AsyncMock(side_effect=fake_not_leaf))
        )
    )
    monkeypatch.setattr("backend.services.gemini_service.build_gemini_client", lambda s: fake_gemini)

    webp_bytes = make_image_bytes(fmt="WEBP", size=(640, 480))
    with TestClient(app) as client:
        res = client.post(
            "/api/scan",
            files={"image": ("object.webp", webp_bytes, "image/webp")},
        )
        assert res.status_code == 200
        body = res.json()
        assert body["is_plant_leaf"] is False
        assert body["not_sure"] is True
        assert body["confidence"] == "low"
        assert len(body["steps"]) == 2


def test_chat_hindi_and_bad_llm_json(monkeypatch):
    async def fake_hi(**kwargs):
        return SimpleNamespace(
            choices=[
                SimpleNamespace(
                    message=SimpleNamespace(
                        content=json.dumps(
                            {
                                "headline": "सुबह सिंचाई करें",
                                "answer": "तेज धूप में सिंचाई से बचें। अधिक जानकारी के लिए कृषि अधिकारी से पूछें।",
                            }
                        )
                    )
                )
            ]
        )

    fake_client = SimpleNamespace(
        chat=SimpleNamespace(completions=SimpleNamespace(create=AsyncMock(side_effect=fake_hi)))
    )
    monkeypatch.setattr("backend.services.groq_service.build_groq_client", lambda s: fake_client)

    with TestClient(app) as client:
        res = client.post("/api/chat", json={"message": "टमाटर की सिंचाई कब करें?"})
        assert res.status_code == 200
        assert res.json()["language"] == "hi"

    bad_json_client = SimpleNamespace(
        chat=SimpleNamespace(
            completions=SimpleNamespace(
                create=AsyncMock(
                    return_value=SimpleNamespace(
                        choices=[SimpleNamespace(message=SimpleNamespace(content="not json"))]
                    )
                )
            )
        )
    )
    monkeypatch.setattr("backend.services.groq_service.build_groq_client", lambda s: bad_json_client)
    with TestClient(app) as client:
        err = client.post("/api/chat", json={"message": "Should I water rice today?"})
        assert err.status_code == 502


def test_rate_limit_enforced():
    app.dependency_overrides[get_settings] = lambda: make_test_settings(rate_limit_requests=2)
    with TestClient(app) as client:
        assert client.post("/api/chat", json={"message": ""}).status_code == 400
        assert client.post("/api/chat", json={"message": ""}).status_code == 400
        third = client.post("/api/chat", json={"message": ""})
        assert third.status_code == 429
