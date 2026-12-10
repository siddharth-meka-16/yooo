from io import BytesIO
from fastapi import HTTPException
from PIL import Image, ImageOps, UnidentifiedImageError

from backend.services.errors import get_error_message

ALLOWED_IMAGE_FORMATS = {"JPEG", "PNG", "WEBP"}


def process_leaf_image(
    raw_bytes: bytes,
    max_bytes: int,
    max_dim: int,
    lang: str = "en",
) -> bytes:
    """Validate, resize to max_dim, and strip metadata from an uploaded leaf image."""
    if not raw_bytes:
        raise HTTPException(status_code=400, detail=get_error_message("invalid_image", lang))
    if len(raw_bytes) > max_bytes:
        raise HTTPException(status_code=413, detail=get_error_message("image_too_large", lang))

    try:
        with Image.open(BytesIO(raw_bytes)) as probe:
            img_format = probe.format
            probe.verify()
        if img_format not in ALLOWED_IMAGE_FORMATS:
            raise HTTPException(status_code=400, detail=get_error_message("invalid_image", lang))

        with Image.open(BytesIO(raw_bytes)) as src:
            img = ImageOps.exif_transpose(src)
            if img.mode != "RGB":
                img = img.convert("RGB")
            img.thumbnail((max_dim, max_dim), Image.Resampling.LANCZOS)
            # Reconstruct from raw pixel bytes to strip all EXIF, XMP, and ICC metadata.
            clean = Image.frombytes("RGB", img.size, img.tobytes())
            output = BytesIO()
            clean.save(output, format="JPEG", quality=85)
            return output.getvalue()
    except HTTPException:
        raise
    except (UnidentifiedImageError, OSError, ValueError) as exc:
        raise HTTPException(status_code=400, detail=get_error_message("invalid_image", lang)) from exc
