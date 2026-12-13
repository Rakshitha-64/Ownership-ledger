import os
from datetime import datetime, timedelta, timezone
from pathlib import Path

import bcrypt
import jwt
from dotenv import load_dotenv
from fastapi import Depends, HTTPException
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session

from database import get_db
from models.user import User

load_dotenv(Path(__file__).parent.parent / ".env")
SECRET_KEY = os.environ["SECRET_KEY"]  # secret stays out of the code
oauth2 = OAuth2PasswordBearer(tokenUrl="/api/auth/login")


def hash_password(password):
    return bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()


def verify_password(password, hashed):
    if len(password.encode()) > 72:  # bcrypt's limit
        return False
    return bcrypt.checkpw(password.encode(), hashed.encode())


def create_token(user_id):
    expires = datetime.now(timezone.utc) + timedelta(hours=2)
    return jwt.encode({"sub": str(user_id), "exp": expires},
                      SECRET_KEY, algorithm="HS256")


# Used by any route that needs a logged-in user
def current_user(token: str = Depends(oauth2), db: Session = Depends(get_db)):
    try:
        data = jwt.decode(token, SECRET_KEY, algorithms=["HS256"])
        user = db.get(User, int(data["sub"]))
    except jwt.InvalidTokenError:
        user = None
    if not user:
        raise HTTPException(401, "Please log in again")
    return user