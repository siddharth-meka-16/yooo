import asyncio
from typing import Any
from fastapi import HTTPException
from groq import AsyncGroq

from backend.config import Settings
from backend.services.errors import get_error_message
from backend.services.json_utils import limit_words, parse_llm_json

_LANG_NAMES = {
    "en": "English",
    "te": "Telugu",
    "hi": "Hindi",
}


def build_groq_client(settings: Settings) -> AsyncGroq:
    """Create an AsyncGroq client using configured API key and timeout."""
    return AsyncGroq(
        api_key=settings.groq_api_key,
        timeout=settings.request_timeout_seconds,
    )


async def ask_farmer_question(
    message: str,
    language: str,
    settings: Settings,
    client: Any | None = None,
) -> dict[str, str]:
    """Send a farmer question to Groq and return validated headline and answer."""
    if client is None and not settings.groq_api_key:
        raise HTTPException(status_code=503, detail=get_error_message("missing_api_key", language))

    groq_client = client or build_groq_client(settings)
    lang_name = _LANG_NAMES.get(language, "English")
    system_prompt = (
        f"You are AgriVeda, a practical advisor for small Indian farmers. "
        f"Reply strictly in {lang_name}. "
        f"Never give pesticide or fertiliser dosages, quantities, or mixing ratios; "
        f"instead tell the farmer to ask a local agriculture officer. "
        f"If you are unsure, say so clearly and do not invent numbers or facts. "
        f'Respond ONLY with valid JSON: {{"headline": "<max 4 words>", "answer": "<max 60 words>"}}.'
    )

    try:
        completion = await asyncio.wait_for(
            groq_client.chat.completions.create(
                model=settings.groq_model,
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": message},
                ],
                temperature=0.3,
                response_format={"type": "json_object"},
            ),
            timeout=settings.request_timeout_seconds,
        )
    except TimeoutError as exc:
        raise HTTPException(status_code=504, detail=get_error_message("timeout", language)) from exc
    except Exception as exc:
        raise HTTPException(status_code=502, detail=get_error_message("service_unavailable", language)) from exc

    raw_content = completion.choices[0].message.content if completion.choices else ""
    try:
        data = parse_llm_json(raw_content or "")
        headline = limit_words(str(data.get("headline", "")), 4)
        answer = limit_words(str(data.get("answer", "")), 60)
        if not headline or not answer:
            raise ValueError("Missing headline or answer")
    except ValueError as exc:
        raise HTTPException(status_code=502, detail=get_error_message("service_unavailable", language)) from exc

    return {
        "headline": headline,
        "answer": answer,
        "language": language,
    }


async def generate_weather_actions(
    weather: dict[str, Any],
    location_label: str,
    language: str,
    settings: Settings,
    client: Any | None = None,
) -> list[dict[str, str]]:
    """Ask Groq for exactly 3 short farming actions grounded only in live weather data."""
    if client is None and not settings.groq_api_key:
        raise HTTPException(status_code=503, detail=get_error_message("missing_api_key", language))

    groq_client = client or build_groq_client(settings)
    lang_name = _LANG_NAMES.get(language, "English")
    system_prompt = (
        f"You are AgriVeda, a practical advisor for small Indian farmers. "
        f"Reply strictly in {lang_name}. "
        f"Based ONLY on the provided weather data, give exactly 3 short farming actions for today. "
        f"Each action needs a short 'title' (2-4 words) and 'reason' (max 6 words). "
        f"Do not include pesticide or fertiliser dosages, and do not invent weather numbers. "
        f'Respond ONLY with valid JSON: {{"actions": [{{"title": "...", "reason": "..."}}]}}.'
    )
    user_prompt = (
        f"Location: {location_label}\n"
        f"Temperature: {weather['temp_c']} C\n"
        f"Condition: {weather['condition']}\n"
        f"Rain chance: {weather['rain_pct']}%\n"
        f"Humidity: {weather['humidity_pct']}%\n"
        f"Wind: {weather['wind_kmh']} km/h"
    )

    try:
        completion = await asyncio.wait_for(
            groq_client.chat.completions.create(
                model=settings.groq_model,
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt},
                ],
                temperature=0.3,
                response_format={"type": "json_object"},
            ),
            timeout=settings.request_timeout_seconds,
        )
    except TimeoutError as exc:
        raise HTTPException(status_code=504, detail=get_error_message("timeout", language)) from exc
    except Exception as exc:
        raise HTTPException(status_code=502, detail=get_error_message("service_unavailable", language)) from exc

    raw_content = completion.choices[0].message.content if completion.choices else ""
    try:
        data = parse_llm_json(raw_content or "")
        actions = data.get("actions")
        if not isinstance(actions, list) or len(actions) < 3:
            raise ValueError("Expected 3 actions")
        result: list[dict[str, str]] = []
        for item in actions[:3]:
            if not isinstance(item, dict):
                raise ValueError("Invalid action item")
            title = limit_words(str(item.get("title", "")), 4)
            reason = limit_words(str(item.get("reason", "")), 6)
            if not title or not reason:
                raise ValueError("Empty action fields")
            result.append({"title": title, "reason": reason})
        return result
    except ValueError as exc:
        raise HTTPException(status_code=502, detail=get_error_message("service_unavailable", language)) from exc
