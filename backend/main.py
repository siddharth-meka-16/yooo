from pathlib import Path
from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles

from backend.routes.chat import router as chat_router
from backend.routes.plan import router as plan_router
from backend.routes.scan import router as scan_router
from backend.services.errors import get_error_message

FRONTEND_DIR = Path(__file__).resolve().parent.parent / "frontend"

app = FastAPI(title="AgriVeda API")


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(
    request: Request,
    exc: RequestValidationError,
) -> JSONResponse:
    """Return friendly validation errors instead of raw schema tracebacks."""
    lang = request.query_params.get("lang", "en")
    path = request.url.path
    if path.endswith("/scan"):
        detail = get_error_message("invalid_image", lang)
    elif path.endswith("/plan"):
        detail = get_error_message("invalid_location", lang)
    else:
        detail = get_error_message("empty_message", lang)
    return JSONResponse(status_code=422, content={"detail": detail})


@app.get("/api/health")
async def health_check() -> dict[str, str]:
    """Basic readiness endpoint."""
    return {"status": "ok"}


app.include_router(chat_router)
app.include_router(plan_router)
app.include_router(scan_router)

if FRONTEND_DIR.is_dir():
    app.mount("/", StaticFiles(directory=str(FRONTEND_DIR), html=True), name="frontend")
