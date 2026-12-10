import math
from typing import Any
from fastapi import APIRouter, Depends, HTTPException, Query

from backend.config import Settings, get_settings
from backend.services.errors import get_error_message, normalize_language
from backend.services.groq_service import generate_weather_actions
from backend.services.rate_limit import enforce_rate_limit
from backend.services.weather_service import fetch_current_weather, plan_cache

router = APIRouter(prefix="/api", tags=["plan"])


@router.get("/plan", dependencies=[Depends(enforce_rate_limit)])
async def plan_endpoint(
    lat: float | None = Query(default=None),
    lon: float | None = Query(default=None),
    lang: str = Query(default="en"),
    settings: Settings = Depends(get_settings),
) -> dict[str, Any]:
    """Return live Open-Meteo weather and 3 Groq actions, cached for 10 minutes."""
    resolved_lang = normalize_language(lang)
    if (lat is None) != (lon is None):
        raise HTTPException(status_code=400, detail=get_error_message("invalid_location", resolved_lang))

    if lat is not None and lon is not None:
        if (
            math.isnan(lat)
            or math.isnan(lon)
            or lat < -90
            or lat > 90
            or lon < -180
            or lon > 180
        ):
            raise HTTPException(
                status_code=400,
                detail=get_error_message("invalid_location", resolved_lang),
            )
        used_lat = lat
        used_lon = lon
        location_label = "Your location"
        is_fallback = False
    else:
        used_lat = settings.default_lat
        used_lon = settings.default_lon
        location_label = "Vijayawada"
        is_fallback = True

    cache_key = (round(used_lat, 2), round(used_lon, 2), location_label, resolved_lang)
    cached = plan_cache.get(cache_key, settings.weather_cache_seconds)
    if cached is not None:
        return cached

    weather = await fetch_current_weather(used_lat, used_lon, resolved_lang, settings)
    actions = await generate_weather_actions(weather, location_label, resolved_lang, settings)
    result = {
        "location": location_label,
        "is_fallback_location": is_fallback,
        "weather": weather,
        "actions": actions,
    }
    plan_cache.set(cache_key, result)
    return result
