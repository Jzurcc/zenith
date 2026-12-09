from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.audit.service import log_audit_event
from app.database import get_db
from app.iam.models import User
from app.iam.schemas import (
    AuthenticatedUser,
    DemoLoginRequest,
    LoginRequest,
    RegisterRequest,
)
from app.iam.security import (
    build_demo_user,
    clear_auth_cookie,
    create_access_token,
    get_current_user,
    hash_password,
    require_scope,
    set_auth_cookie,
    user_to_authenticated,
    verify_password,
)

router = APIRouter(prefix="/api/v1/auth", tags=["auth"])


@router.post(
    "/register",
    response_model=AuthenticatedUser,
    status_code=status.HTTP_201_CREATED,
)
async def register(
    body: RegisterRequest,
    response: Response,
    db: AsyncSession = Depends(get_db),
) -> AuthenticatedUser:
    normalized_email = body.email.strip().lower()
    existing = await db.execute(select(User).where(User.email == normalized_email))
    if existing.scalar_one_or_none() is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists",
        )

    db_user = User(
        email=normalized_email,
        password_hash=hash_password(body.password),
        full_name=body.full_name.strip(),
        practitioner_role=body.practitioner_role,
        department=body.department.strip(),
    )
    db.add(db_user)
    await db.flush()

    await log_audit_event(
        db,
        actor_id=db_user.id,
        practitioner_role=db_user.practitioner_role,
        action="CREATE",
        resource_type="User",
        resource_id=str(db_user.id),
    )
    await db.commit()
    await db.refresh(db_user)

    auth_user = user_to_authenticated(db_user)
    set_auth_cookie(response, create_access_token(auth_user))
    return auth_user


@router.post("/login", response_model=AuthenticatedUser)
async def login(
    body: LoginRequest,
    response: Response,
    db: AsyncSession = Depends(get_db),
) -> AuthenticatedUser:
    normalized_email = body.email.strip().lower()
    result = await db.execute(select(User).where(User.email == normalized_email))
    db_user = result.scalar_one_or_none()

    if db_user is None or not verify_password(body.password, db_user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )

    await log_audit_event(
        db,
        actor_id=db_user.id,
        practitioner_role=db_user.practitioner_role,
        action="LOGIN",
        resource_type="User",
        resource_id=str(db_user.id),
    )
    await db.commit()

    auth_user = user_to_authenticated(db_user)
    set_auth_cookie(response, create_access_token(auth_user))
    return auth_user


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
