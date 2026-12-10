from collections import defaultdict, deque
import time
from fastapi import Depends, HTTPException, Request

from backend.config import Settings, get_settings
from backend.services.errors import get_error_message


class InMemoryRateLimiter:
    """Simple sliding-window per-IP rate limiter."""

    def __init__(self) -> None:
        self._hits: dict[str, deque[float]] = defaultdict(deque)

    def check(self, key: str, limit: int, window_seconds: int) -> bool:
        """Record a hit for key and return True if allowed, False if rate-limited."""
        now = time.monotonic()
        cutoff = now - window_seconds
        bucket = self._hits[key]
        while bucket and bucket[0] <= cutoff:
            bucket.popleft()
        if len(bucket) >= limit:
            return False
        bucket.append(now)
        return True

    def reset(self) -> None:
        """Clear all recorded request timestamps."""
        self._hits.clear()


rate_limiter = InMemoryRateLimiter()


def enforce_rate_limit(
    request: Request,
    settings: Settings = Depends(get_settings),
) -> None:
    """FastAPI dependency enforcing per-IP rate limits."""
    client_ip = request.client.host if request.client and request.client.host else "unknown"
    lang = request.query_params.get("lang", "en")
    allowed = rate_limiter.check(
        client_ip,
        limit=settings.rate_limit_requests,
        window_seconds=settings.rate_limit_window_seconds,
    )
    if not allowed:
        raise HTTPException(
            status_code=429,
            detail=get_error_message("rate_limited", lang),
        )
