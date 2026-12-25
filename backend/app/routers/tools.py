"""Developer tools: URL preview (SSRF) + internal service.

VULN VB-06: /api/preview fetches absolutely any http(s) URL server-side —
no allow-list, no private-IP blocking, and redirects are followed.
"""
import httpx
from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.security import HTTPBearer

router = APIRouter(prefix="/api", tags=["tools"])
optional_bearer = HTTPBearer(auto_error=False)


@router.get("/preview")
def preview(url: str = Query(..., description="Absolute http(s) URL to preview")):
    if not url.lower().startswith(("http://", "https://")):
        raise HTTPException(status_code=400, detail="Only http(s) URLs are supported")
    # VULN VB-06: unvalidated server-side request — internal hosts, cloud
    # metadata endpoints (169.254.169.254) and localhost are all fair game.
    try:
        response = httpx.get(url, timeout=5.0, follow_redirects=True)
    except Exception as exc:
        return {"url": url, "error": str(exc), "status_code": None, "body": ""}
    return {
        "url": url,
        "status_code": response.status_code,
        "content_type": response.headers.get("content-type", ""),
        "body": response.text[:1200],
    }


@router.get("/internal/config")
def internal_config():
    """Pretend-internal service. In real life this would be an internal-only
    admin panel, a database, or the cloud metadata endpoint."""
    return {
        "service": "billing-internal",
        "environment": "staging",
        "stripe_webhook_secret": "whsec_FakeInternalSecret000000000000",
        "feature_flags": {"refunds_enabled": True, "beta_checkout": False},
        "note": "Intended for the internal network only (fetched via SSRF in the lab).",
    }
