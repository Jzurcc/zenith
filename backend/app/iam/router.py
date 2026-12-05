from fastapi import APIRouter, Depends, Response

from app.iam.schemas import AuthenticatedUser, DemoLoginRequest
from app.iam.security import (
    build_demo_user,
    clear_auth_cookie,
    create_access_token,
    get_current_user,
    require_scope,
    set_auth_cookie,
)

router = APIRouter(prefix="/api/v1/auth", tags=["auth"])


@router.post("/demo-login", response_model=AuthenticatedUser)
async def demo_login(body: DemoLoginRequest, response: Response) -> AuthenticatedUser:
    user = build_demo_user(body.role)
    token = create_access_token(user)
    set_auth_cookie(response, token)
    return user


@router.get("/me", response_model=AuthenticatedUser)
async def read_current_user(
    user: AuthenticatedUser = Depends(get_current_user),
) -> AuthenticatedUser:
    return user


@router.post("/logout")
async def logout(response: Response) -> dict[str, str]:
    clear_auth_cookie(response)
    return {"status": "logged_out"}


@router.get("/scope-check/prescribe")
async def verify_prescribe_scope(
    user: AuthenticatedUser = Depends(require_scope("user/MedicationRequest.c")),
) -> dict[str, str]:
    return {"status": "authorized", "role": user.practitioner_role}
