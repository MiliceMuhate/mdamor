import secrets
from datetime import timedelta

from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..database import get_db
from ..levels import LEVELS, SUBSCRIPTION_DAYS
from ..models import Payment, User, now_utc
from ..schemas import LevelOut, MeOut, PaymentIn, PaymentOut
from ..security import current_user

router = APIRouter(prefix="/api", tags=["níveis"])


@router.get("/levels", response_model=list[LevelOut])
def list_levels():
    return list(LEVELS.values())


@router.post("/payments", response_model=MeOut, status_code=201)
def pay(data: PaymentIn, user: User = Depends(current_user), db: Session = Depends(get_db)):
    """Pagamento simulado (M-Pesa / e-Mola). Integre aqui o gateway real."""
    level = LEVELS[data.level]
    now = now_utc()

    # Renovar o mesmo nível activo soma os dias; mudar de nível começa um novo período.
    if user.level == data.level and user.has_active_level:
        start = user.level_expires_at
    else:
        start = now

    db.add(
        Payment(
            user_id=user.id,
            level=data.level,
            amount=level["price"],
            method=data.method,
            phone=data.phone,
            reference=f"MDA{secrets.token_hex(5).upper()}",
        )
    )
    user.level = data.level
    user.level_expires_at = start + timedelta(days=SUBSCRIPTION_DAYS)
    db.commit()
    return user


@router.get("/payments", response_model=list[PaymentOut])
def my_payments(user: User = Depends(current_user), db: Session = Depends(get_db)):
    return db.scalars(
        select(Payment).where(Payment.user_id == user.id).order_by(Payment.created_at.desc())
    ).all()
