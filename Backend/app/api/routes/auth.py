import secrets
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException, Request, Response, status
from sqlalchemy import delete, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.api.dependencies.auth import get_current_user, require_trusted_origin
from app.api.schemas.auth import AuthResponse, LoginRequest, SignupRequest, UserResponse
from app.core.security import (
    hash_password,
    hash_session_token,
    new_session_token,
    verify_password,
)
from app.core.settings import settings
from app.db.models import User, UserSession
from app.db.session import get_db

router = APIRouter(prefix="/auth", tags=["Authentication"])
DUMMY_PASSWORD_HASH = hash_password(secrets.token_urlsafe(24))


def public_user(user: User) -> UserResponse:
    return UserResponse(
        id=user.id,
        email=user.email,
        full_name=user.full_name,
        created_at=user.created_at,
    )


def create_session(db: Session, user: User) -> tuple[str, datetime]:
    token = new_session_token()
    expires_at = datetime.now(timezone.utc) + timedelta(
        days=settings.session_expiry_days
    )
    db.add(
        UserSession(
            user_id=user.id,
            token_hash=hash_session_token(token),
            expires_at=expires_at,
        )
    )
    return token, expires_at


def set_session_cookie(response: Response, token: str) -> None:
    response.set_cookie(
        key=settings.session_cookie_name,
        value=token,
        max_age=settings.session_expiry_days * 24 * 60 * 60,
        httponly=True,
        secure=settings.cookie_secure,
        samesite=settings.cookie_samesite,
        path="/",
    )


@router.post(
    "/signup",
    response_model=AuthResponse,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(require_trusted_origin)],
)
def signup(
    payload: SignupRequest,
    response: Response,
    db: Session = Depends(get_db),
) -> AuthResponse:
    user = User(
        email=payload.email,
        full_name=payload.full_name,
        password_hash=hash_password(payload.password),
    )
    db.add(user)

    try:
        db.flush()
        token, _ = create_session(db, user)
        db.commit()
        db.refresh(user)
    except IntegrityError as error:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists.",
        ) from error
    except SQLAlchemyError as error:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Account storage is unavailable.",
        ) from error

    set_session_cookie(response, token)
    return AuthResponse(user=public_user(user))


@router.post(
    "/signin",
    response_model=AuthResponse,
    dependencies=[Depends(require_trusted_origin)],
)
def signin(
    payload: LoginRequest,
    response: Response,
    db: Session = Depends(get_db),
) -> AuthResponse:
    try:
        user = db.scalar(select(User).where(User.email == payload.email))
        password_hash_value = user.password_hash if user else DUMMY_PASSWORD_HASH

        if not verify_password(payload.password, password_hash_value) or user is None:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Email or password is incorrect.",
            )

        now = datetime.now(timezone.utc)
        db.execute(
            delete(UserSession).where(
                UserSession.user_id == user.id,
                UserSession.expires_at <= now,
            )
        )
        token, _ = create_session(db, user)
        db.commit()
    except HTTPException:
        raise
    except SQLAlchemyError as error:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Account storage is unavailable.",
        ) from error

    set_session_cookie(response, token)
    return AuthResponse(user=public_user(user))


@router.post("/logout", dependencies=[Depends(require_trusted_origin)])
def logout(
    request: Request,
    response: Response,
    db: Session = Depends(get_db),
) -> dict[str, str]:
    token = request.cookies.get(settings.session_cookie_name)
    if token:
        try:
            db.execute(
                delete(UserSession).where(
                    UserSession.token_hash == hash_session_token(token)
                )
            )
            db.commit()
        except SQLAlchemyError as error:
            db.rollback()
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail="Account storage is unavailable.",
            ) from error

    response.delete_cookie(
        key=settings.session_cookie_name,
        httponly=True,
        secure=settings.cookie_secure,
        samesite=settings.cookie_samesite,
        path="/",
    )
    return {"status": "signed out"}


@router.get("/me", response_model=UserResponse)
def current_account(user: User = Depends(get_current_user)) -> UserResponse:
    return public_user(user)
