import asyncio
from typing import Any
from fastapi import HTTPException
from google import genai
from google.genai import types

from backend.config import Settings
from backend.services.errors import get_error_message
from backend.services.json_utils import parse_llm_json

_LANG_NAMES = {
    "en": "English",
    "te": "Telugu",
    "hi": "Hindi",
}
_VALID_CONFIDENCE = {"high", "medium", "low"}


def build_gemini_client(settings: Settings) -> genai.Client:
    """Create a Google GenAI client using configured API key and timeout."""
    return genai.Client(
        api_key=settings.gemini_api_key,
        http_options=types.HttpOptions(timeout=int(settings.request_timeout_seconds * 1000)),
    )


async def scan_leaf_image(
    image_bytes: bytes,
    language: str,
    settings: Settings,
    client: Any | None = None,
) -> dict[str, Any]:
    """Analyze a resized, metadata-free leaf photo using Gemini."""
    if client is None and not settings.gemini_api_key:
        raise HTTPException(status_code=503, detail=get_error_message("missing_api_key", language))

    gemini_client = client or build_gemini_client(settings)
    lang_name = _LANG_NAMES.get(language, "English")
    prompt = (
        f"You are AgriVeda, a crop health assistant for small Indian farmers. "
        f"Reply strictly in {lang_name}. "
        f"Inspect the uploaded image. Never give pesticide or fertiliser dosages, quantities, "
        f"or mixing ratios. Never output a numeric percentage. "
        f"If the image is NOT a plant leaf, set is_plant_leaf to false and not_sure to true. "
        f"If the photo is blurry or unclear, set not_sure to true and confidence to 'low'. "
        f"Provide exactly 2 safe, general next steps in 'steps' (short, practical, no dosages). "
        f'Respond ONLY with valid JSON: '
        f'{{"is_plant_leaf": true, "problem": "short name", "confidence": "high|medium|low", '
        f'"steps": ["step 1", "step 2"], "not_sure": false}}.'
    )

    try:
        response = await asyncio.wait_for(
            gemini_client.aio.models.generate_content(
                model=settings.gemini_model,
                contents=[
                    prompt,
                    types.Part.from_bytes(data=image_bytes, mime_type="image/jpeg"),
                ],
                config=types.GenerateContentConfig(
                    response_mime_type="application/json",
                    temperature=0.2,
                ),
            ),
            timeout=settings.request_timeout_seconds,
        )
    except TimeoutError as exc:
        raise HTTPException(status_code=504, detail=get_error_message("timeout", language)) from exc
    except Exception as exc:
        raise HTTPException(status_code=502, detail=get_error_message("service_unavailable", language)) from exc

    raw_text = getattr(response, "text", "") or ""
    try:
        data = parse_llm_json(raw_text)
        is_plant_leaf = bool(data.get("is_plant_leaf", False))
        not_sure = bool(data.get("not_sure", False))
        problem = str(data.get("problem", "")).strip()
        confidence = str(data.get("confidence", "low")).strip().lower()
        if confidence not in _VALID_CONFIDENCE:
            confidence = "low"
        steps_raw = data.get("steps")
        if not isinstance(steps_raw, list):
            raise ValueError("Missing steps list")
        steps = [str(s).strip() for s in steps_raw if str(s).strip()][:2]
        if len(steps) != 2 or not problem:
            raise ValueError("Incomplete scan response")
    except ValueError as exc:
        raise HTTPException(status_code=502, detail=get_error_message("service_unavailable", language)) from exc

    return {
        "is_plant_leaf": is_plant_leaf,
        "problem": problem,
        "confidence": confidence,
        "steps": steps,
        "not_sure": not_sure,
    }
