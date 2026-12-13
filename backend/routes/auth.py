from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import OAuth2PasswordRequestForm
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy.orm import Session

from database import get_db
from models.user import User
from security.auth import (create_token, current_user,
                           hash_password, verify_password)

router = APIRouter(prefix="/api/auth", tags=["Authentication"])


class RegisterData(BaseModel):
    name: str = Field(min_length=2, max_length=50)
    email: EmailStr
    password: str = Field(min_length=8, max_length=64)


def public(user):  # never send the password hash back
    return {"id": user.id, "name": user.name,
            "email": user.email, "role": user.role}


@router.post("/register", status_code=201)
def register(data: RegisterData, db: Session = Depends(get_db)):
    email = data.email.lower()
    if db.query(User).filter(User.email == email).first():
        raise HTTPException(409, "Email already registered")
    if len(data.password.encode()) > 72:
        raise HTTPException(422, "Password is too long")
    user = User(name=data.name, email=email,
                password_hash=hash_password(data.password))
    db.add(user)
    db.commit()
    return public(user)


@router.post("/login")
def login(form: OAuth2PasswordRequestForm = Depends(),
          db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == form.username.lower()).first()
    if not user or not verify_password(form.password, user.password_hash):
        raise HTTPException(401, "Wrong email or password")
    return {"access_token": create_token(user.id), "token_type": "bearer"}


@router.get("/me")
def me(user: User = Depends(current_user)):
    return public(user)