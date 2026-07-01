from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.ext.asyncio import AsyncSession
from typing import Any

from app.core.config import settings
from app.database.session import get_db
from app.schemas.user import UserCreate, UserRead
from app.schemas.token import Token
from app.repositories.user_repo import UserRepository
from app.core.security import verify_password, create_access_token, create_password_reset_token, verify_password_reset_token, get_password_hash
from app.api.dependencies import get_current_user
from app.models.user import User
from app.utils.email import send_password_reset_email

router = APIRouter()

@router.post("/register", response_model=UserRead)
async def register(
    user_in: UserCreate,
    db: AsyncSession = Depends(get_db)
) -> Any:
    repo = UserRepository(db)
    user = await repo.get_by_email(user_in.email)
    if user:
        raise HTTPException(
            status_code=400,
            detail="The user with this email already exists in the system.",
        )
    user = await repo.get_by_username(user_in.username)
    if user:
        raise HTTPException(
            status_code=400,
            detail="The user with this username already exists in the system.",
        )
    user = await repo.create(user_in)
    return user

@router.post("/login", response_model=Token)
async def login_access_token(
    db: AsyncSession = Depends(get_db),
    form_data: OAuth2PasswordRequestForm = Depends()
) -> Any:
    repo = UserRepository(db)
    # Form data usually passes username, but we might use email or username. Let's allow email login first
    user = await repo.get_by_email(form_data.username)
    if not user:
        # fallback to username
        user = await repo.get_by_username(form_data.username)
        
    if not user or not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(status_code=400, detail="Incorrect email/username or password")
    elif not user.is_active:
        raise HTTPException(status_code=400, detail="Inactive user")
        
    return {
        "access_token": create_access_token(user.id),
        "token_type": "bearer",
    }

@router.get("/me", response_model=UserRead)
async def read_users_me(
    current_user: User = Depends(get_current_user)
) -> Any:
    return current_user

from pydantic import BaseModel, EmailStr

class ForgotPasswordRequest(BaseModel):
    email: EmailStr

class ResetPasswordRequest(BaseModel):
    email: EmailStr
    token: str
    password: str

@router.post("/forgot-password")
async def forgot_password(
    request: ForgotPasswordRequest,
    db: AsyncSession = Depends(get_db)
) -> Any:
    repo = UserRepository(db)
    user = await repo.get_by_email(request.email)
    if not user:
        raise HTTPException(status_code=404, detail="Email address not found")
        
    token = create_password_reset_token(user.email, user.hashed_password)
    reset_link = f"http://localhost:3000/reset-password?token={token}&email={user.email}"
    
    # Check if SMTP is configured
    if settings.SMTP_HOST:
        try:
            send_password_reset_email(
                email_to=user.email,
                username=user.full_name or user.username,
                reset_link=reset_link
            )
            return {"detail": "Password reset email has been sent successfully."}
        except Exception as e:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"Failed to send password reset email: {str(e)}"
            )
    else:
        # Development / Mock Mode fallback: log the reset link and save it locally
        print(f"\n==========================================")
        print(f"DEVELOPMENT MODE: PASSWORD RESET LINK GENERATED FOR {user.email}:")
        print(reset_link)
        print(f"==========================================\n")
        
        try:
            import os
            from pathlib import Path
            # Write to old hardcoded scratch path (for backward compatibility)
            scratch_dir = r"C:\Users\ASUS\.gemini\antigravity\brain\aba84256-0d0e-4d62-8b43-79b6489e47ec\scratch"
            os.makedirs(scratch_dir, exist_ok=True)
            with open(os.path.join(scratch_dir, "reset_links.txt"), "w") as f:
                f.write(reset_link)
            
            # Write to portable workspace path
            workspace_reset_file = Path(__file__).resolve().parents[3] / "reset_links.txt"
            with open(workspace_reset_file, "w") as f:
                f.write(reset_link)
            print(f"Written password reset link to: {workspace_reset_file}")
        except Exception as e:
            print(f"Error writing reset link to file: {e}")
            
        return {"detail": "Password reset link has been generated and logged locally (Development Mode)."}

@router.post("/reset-password")
async def reset_password(
    request: ResetPasswordRequest,
    db: AsyncSession = Depends(get_db)
) -> Any:
    repo = UserRepository(db)
    user = await repo.get_by_email(request.email)
    if not user:
        raise HTTPException(status_code=404, detail="Email address not found")
        
    # Verify token
    verified_email = verify_password_reset_token(request.token, user.hashed_password)
    if not verified_email or verified_email != request.email:
        raise HTTPException(status_code=400, detail="Invalid or expired password reset token")
        
    # Update password
    if len(request.password) < 8:
        raise HTTPException(status_code=400, detail="Password must be at least 8 characters long")
        
    user.hashed_password = get_password_hash(request.password)
    db.add(user)
    await db.commit()
    return {"detail": "Password has been reset successfully."}
