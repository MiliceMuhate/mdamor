from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import User
from ..schemas import AuthOut, LoginIn, MeOut, RegisterIn
from ..security import create_token, hash_password, verify_password

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/register", response_model=AuthOut, status_code=201)
def register(data: RegisterIn, db: Session = Depends(get_db)):
    email = data.email.lower()
    if db.scalar(select(User).where(User.email == email)):
        raise HTTPException(409, "Este email já está registado.")
    user = User(
        name=data.name.strip(),
        email=email,
        password_hash=hash_password(data.password),
        age=data.age,
        gender=data.gender,
        interested_in=data.interested_in,
        city=data.city.strip() or "Maputo",
        bio=data.bio.strip(),
    )
    db.add(user)
    db.commit()
    return AuthOut(token=create_token(user.id), user=MeOut.model_validate(user))


@router.post("/login", response_model=AuthOut)
def login(data: LoginIn, db: Session = Depends(get_db)):
    user = db.scalar(select(User).where(User.email == data.email.lower()))
    if not user or not verify_password(data.password, user.password_hash):
        raise HTTPException(401, "Email ou palavra-passe incorrectos.")
    return AuthOut(token=create_token(user.id), user=MeOut.model_validate(user))
