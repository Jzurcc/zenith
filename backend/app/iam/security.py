from collections.abc import Callable
from datetime import datetime, timedelta, timezone
from typing import cast

import jwt
from fastapi import Cookie, Depends, HTTPException, Response, status
from pwdlib import PasswordHash

from app.config import settings
from app.iam.models import User
from app.iam.schemas import ROLE_SCOPES, AuthenticatedUser, PractitionerRole

COOKIE_NAME = "zenith_access_token"
_password_hasher = PasswordHash.recommended()

DEMO_ACCOUNTS: dict[PractitionerRole, dict[str, str]] = {
    "PHYSICIAN": {
        "id": "00000000-0000-4000-8000-000000000101",
        "email": "elena.vance@zenith.health",
        "full_name": "Dr. Elena Vance, MD",
        "department": "Internal Medicine · Attending",
    },
    "NURSE": {
        "id": "00000000-0000-4000-8000-000000000102",
        "email": "maya.santos@zenith.health",
        "full_name": "Maya Santos, RN",
        "department": "Clinical Triage & Intake",
    },
    "ADMIN": {
        "id": "00000000-0000-4000-8000-000000000103",
        "email": "marcus.chen@zenith.health",
        "full_name": "Marcus Chen, CISSP",
        "department": "Health Information & Compliance",
    },
}


def hash_password(password: str) -> str:
    return _password_hasher.hash(password)


def verify_password(password: str, password_hash: str) -> bool:
    return _password_hasher.verify(password, password_hash)


def user_to_authenticated(user: User) -> AuthenticatedUser:
    role = cast(PractitionerRole, user.practitioner_role)
    return AuthenticatedUser(
        id=str(user.id),
        email=user.email,
        full_name=user.full_name,
        practitioner_role=role,
        department=user.department,
        scopes=ROLE_SCOPES[role],
    )


def build_demo_user(role: PractitionerRole) -> AuthenticatedUser:
    profile = DEMO_ACCOUNTS[role]
    return AuthenticatedUser(
        id=profile["id"],
        email=profile["email"],
        full_name=profile["full_name"],
        practitioner_role=role,
        department=profile["department"],
        scopes=ROLE_SCOPES[role],
    )


def create_access_token(user: AuthenticatedUser) -> str:
    now = datetime.now(timezone.utc)
    payload = {
        "sub": user.id,
        "email": user.email,
        "full_name": user.full_name,
        "role": user.practitioner_role,
        "department": user.department,
        "scopes": user.scopes,
        "iat": int(now.timestamp()),
        "exp": int((now + timedelta(minutes=settings.jwt_expire_minutes)).timestamp()),
    }
    return jwt.encode(payload, settings.jwt_secret, algorithm=settings.jwt_algorithm)


def set_auth_cookie(response: Response, token: str) -> None:
    response.set_cookie(
        key=COOKIE_NAME,
        value=token,
        httponly=True,
        samesite="lax",
        secure=False,
        max_age=settings.jwt_expire_minutes * 60,
        path="/",
    )


def clear_auth_cookie(response: Response) -> None:
    response.delete_cookie(key=COOKIE_NAME, path="/", samesite="lax")


async def get_current_user(
    token: str | None = Cookie(default=None, alias=COOKIE_NAME),
) -> AuthenticatedUser:
    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Not authenticated",
        )
    try:
        payload = jwt.decode(
            token,
            settings.jwt_secret,
            algorithms=[settings.jwt_algorithm],
        )
        return AuthenticatedUser(
            id=payload["sub"],
            email=payload["email"],
            full_name=payload["full_name"],
            practitioner_role=payload["role"],
            department=payload["department"],
            scopes=payload["scopes"],
        )
    except jwt.PyJWTError as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired session token",
        ) from exc


def has_smart_scope(granted_scopes: list[str], required_scope: str) -> bool:
    """Match SMART v2 scopes (e.g. 'user/MedicationRequest.c' in '.crus')."""
    if required_scope in granted_scopes:
        return True
    if "." not in required_scope:
        return False
    req_resource, req_ops = required_scope.rsplit(".", 1)
    for scope in granted_scopes:
        if "." not in scope:
            continue
        resource, ops = scope.rsplit(".", 1)
        if resource == req_resource and all(op in ops for op in req_ops):
            return True
    return False


def require_scope(required_scope: str) -> Callable[..., AuthenticatedUser]:
    async def dependency(
        user: AuthenticatedUser = Depends(get_current_user),
    ) -> AuthenticatedUser:
        if not has_smart_scope(user.scopes, required_scope):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Missing required SMART scope: {required_scope}",
            )
        return user

    return dependency
