"""Authentication for administrative approval actions."""

from __future__ import annotations

import secrets

from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from app.config import get_settings

_bearer = HTTPBearer(auto_error=False)


async def require_admin_token(
    credentials: HTTPAuthorizationCredentials | None = Depends(_bearer),
) -> str:
    """Require the configured admin token in production.

    Local development stays convenient when no token is configured. Production
    deployments fail closed if the secret is missing.
    """
    settings = get_settings()
    configured_token = settings.admin_api_token

    if not configured_token and settings.app_env != "production":
        return "admin"

    if not configured_token:
        raise HTTPException(
            status_code=503,
            detail="Administrative actions are not configured.",
        )

    supplied_token = credentials.credentials if credentials else ""
    if not secrets.compare_digest(supplied_token, configured_token):
        raise HTTPException(
            status_code=401,
            detail="A valid admin API token is required.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    return "admin"
