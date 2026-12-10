from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from backend.config import Settings, get_settings
from backend.services.errors import get_error_message, normalize_language
from backend.services.groq_service import ask_farmer_question
from backend.services.rate_limit import enforce_rate_limit

router = APIRouter(prefix="/api", tags=["chat"])


class ChatRequest(BaseModel):
    """Input payload for POST /api/chat."""

    message: str
    language: str | None = None


@router.post("/chat", dependencies=[Depends(enforce_rate_limit)])
async def chat_endpoint(
    payload: ChatRequest,
    settings: Settings = Depends(get_settings),
) -> dict[str, str]:
    """Answer a farmer's question in their language with no dosage advice."""
    cleaned = payload.message.strip()
    resolved_lang = normalize_language(payload.language, cleaned)
    if not cleaned:
        raise HTTPException(status_code=400, detail=get_error_message("empty_message", resolved_lang))
    if len(cleaned) > settings.max_chat_length:
        raise HTTPException(
            status_code=400,
            detail=get_error_message("message_too_long", resolved_lang),
        )
    return await ask_farmer_question(cleaned, resolved_lang, settings)
