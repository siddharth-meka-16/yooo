from typing import Any
from fastapi import APIRouter, Depends, File, Form, UploadFile

from backend.config import Settings, get_settings
from backend.services.errors import normalize_language
from backend.services.gemini_service import scan_leaf_image
from backend.services.image_service import process_leaf_image
from backend.services.rate_limit import enforce_rate_limit

router = APIRouter(prefix="/api", tags=["scan"])


@router.post("/scan", dependencies=[Depends(enforce_rate_limit)])
async def scan_endpoint(
    image: UploadFile = File(...),
    lang: str = Form(default="en"),
    settings: Settings = Depends(get_settings),
) -> dict[str, Any]:
    """Validate, resize, strip metadata, and analyze a leaf photo with Gemini."""
    resolved_lang = normalize_language(lang)
    max_bytes = settings.max_upload_mb * 1024 * 1024
    raw_bytes = await image.read(max_bytes + 1)
    await image.close()

    clean_bytes = process_leaf_image(
        raw_bytes=raw_bytes,
        max_bytes=max_bytes,
        max_dim=settings.max_image_dim,
        lang=resolved_lang,
    )
    return await scan_leaf_image(clean_bytes, resolved_lang, settings)
