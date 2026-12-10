import time
from typing import Any
from fastapi import HTTPException
import httpx

from backend.config import Settings
from backend.services.errors import get_error_message

OPEN_METEO_URL = "https://api.open-meteo.com/v1/forecast"

_WMO_CONDITIONS: dict[int, str] = {
    0: "Clear sky",
    1: "Mainly clear",
    2: "Partly cloudy",
    3: "Overcast",
    45: "Foggy",
    48: "Foggy",
    51: "Light drizzle",
    53: "Drizzle",
    55: "Heavy drizzle",
    61: "Light rain",
    63: "Rain",
    65: "Heavy rain",
    80: "Rain showers",
    81: "Rain showers",
    82: "Heavy showers",
    95: "Thunderstorm",
    96: "Thunderstorm",
    99: "Thunderstorm",
}


class TTLCache:
    """Simple in-memory TTL cache keyed by location and language."""

    def __init__(self) -> None:
        self._store: dict[tuple[Any, ...], tuple[float, Any]] = {}

    def get(self, key: tuple[Any, ...], ttl_seconds: int) -> Any | None:
        """Return cached value if present and unexpired, else None."""
        entry = self._store.get(key)
        if not entry:
            return None
        created_at, value = entry
        if time.monotonic() - created_at >= ttl_seconds:
            self._store.pop(key, None)
            return None
        return value

    def set(self, key: tuple[Any, ...], value: Any) -> None:
        """Store a value with the current monotonic timestamp."""
        self._store[key] = (time.monotonic(), value)

    def clear(self) -> None:
        """Clear all cached entries."""
        self._store.clear()


plan_cache = TTLCache()


def _describe_weather_code(code: int | float | None) -> str:
    """Convert a WMO weather code into a concise condition label."""
    if code is None:
        return "Weather update"
    return _WMO_CONDITIONS.get(int(code), "Cloudy")


def _extract_rain_probability(payload: dict[str, Any], current: dict[str, Any]) -> int:
    """Extract current rain probability from Open-Meteo current or hourly arrays."""
    direct = current.get("precipitation_probability")
    if direct is not None:
        return max(0, min(100, round(float(direct))))

    hourly = payload.get("hourly") or {}
    times = hourly.get("time") or []
    probs = hourly.get("precipitation_probability") or []
    current_time = current.get("time")
    if current_time and times and len(times) == len(probs):
        hour_prefix = str(current_time)[:13]
        for t_val, p_val in zip(times, probs):
            if str(t_val).startswith(hour_prefix) and p_val is not None:
                return max(0, min(100, round(float(p_val))))
    for p_val in probs:
        if p_val is not None:
            return max(0, min(100, round(float(p_val))))
    raise ValueError("Missing precipitation_probability")


async def fetch_current_weather(
    lat: float,
    lon: float,
    lang: str,
    settings: Settings,
    http_client: httpx.AsyncClient | None = None,
) -> dict[str, Any]:
    """Fetch current temperature, rain chance, humidity, and wind from Open-Meteo."""
    params = {
        "latitude": lat,
        "longitude": lon,
        "current": "temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code,precipitation_probability",
        "hourly": "precipitation_probability",
        "forecast_days": 1,
        "timezone": "auto",
    }
    try:
        if http_client is not None:
            response = await http_client.get(
                OPEN_METEO_URL,
                params=params,
                timeout=settings.request_timeout_seconds,
            )
        else:
            async with httpx.AsyncClient(timeout=settings.request_timeout_seconds) as client:
                response = await client.get(OPEN_METEO_URL, params=params)
        response.raise_for_status()
        payload = response.json()
    except httpx.TimeoutException as exc:
        raise HTTPException(status_code=504, detail=get_error_message("timeout", lang)) from exc
    except (httpx.HTTPError, ValueError) as exc:
        raise HTTPException(status_code=502, detail=get_error_message("weather_unavailable", lang)) from exc

    current = payload.get("current")
    if not isinstance(current, dict):
        raise HTTPException(status_code=502, detail=get_error_message("weather_unavailable", lang))

    try:
        temp_raw = current.get("temperature_2m")
        humidity_raw = current.get("relative_humidity_2m")
        wind_raw = current.get("wind_speed_10m")
        if temp_raw is None or humidity_raw is None or wind_raw is None:
            raise ValueError("Missing required weather fields")
        rain_pct = _extract_rain_probability(payload, current)
        return {
            "temp_c": round(float(temp_raw)),
            "condition": _describe_weather_code(current.get("weather_code")),
            "rain_pct": rain_pct,
            "humidity_pct": max(0, min(100, round(float(humidity_raw)))),
            "wind_kmh": max(0, round(float(wind_raw))),
        }
    except (TypeError, ValueError) as exc:
        raise HTTPException(status_code=502, detail=get_error_message("weather_unavailable", lang)) from exc
