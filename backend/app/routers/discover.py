from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import and_, func, or_, select
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Match, Swipe, User, now_utc
from ..schemas import PublicUser, SwipeIn, SwipeOut
from ..security import current_user

router = APIRouter(prefix="/api", tags=["descobrir"])


def require_level(user: User) -> None:
    if not user.has_active_level:
        raise HTTPException(402, "Escolhe e paga um nível para começares a ver pessoas.")


def compatible_filter(me: User):
    """Mesmo nível activo + preferências de género compatíveis nos dois sentidos."""
    conditions = [
        User.id != me.id,
        User.level == me.level,
        User.level_expires_at > now_utc(),
        or_(User.interested_in == me.gender, User.interested_in == "todos"),
    ]
    if me.interested_in != "todos":
        conditions.append(User.gender == me.interested_in)
    return and_(*conditions)


@router.get("/discover", response_model=list[PublicUser])
def discover(user: User = Depends(current_user), db: Session = Depends(get_db)):
    require_level(user)
    already = select(Swipe.to_id).where(Swipe.from_id == user.id)
    return db.scalars(
        select(User)
        .where(compatible_filter(user), User.id.not_in(already))
        .order_by(func.random())
        .limit(20)
    ).all()


@router.post("/swipe", response_model=SwipeOut)
def swipe(data: SwipeIn, user: User = Depends(current_user), db: Session = Depends(get_db)):
    require_level(user)
    target = db.scalar(select(User).where(User.id == data.target_id, compatible_filter(user)))
    if not target:
        raise HTTPException(404, "Esta pessoa não está disponível no teu nível.")

    existing = db.scalar(select(Swipe).where(Swipe.from_id == user.id, Swipe.to_id == target.id))
    if existing:
        existing.liked = data.liked
    else:
        db.add(Swipe(from_id=user.id, to_id=target.id, liked=data.liked))

    result = SwipeOut(matched=False)
    if data.liked:
        reciprocal = db.scalar(
            select(Swipe).where(Swipe.from_id == target.id, Swipe.to_id == user.id, Swipe.liked.is_(True))
        )
        if reciprocal:
            a, b = sorted((user.id, target.id))
            match = db.scalar(select(Match).where(Match.user_a == a, Match.user_b == b))
            if not match:
                match = Match(user_a=a, user_b=b, level=user.level)
                db.add(match)
                db.flush()
            result = SwipeOut(matched=True, match_id=match.id, user=PublicUser.model_validate(target))

    db.commit()
    return result


@router.get("/likes/count")
def likes_count(user: User = Depends(current_user), db: Session = Depends(get_db)):
    """Quantas pessoas do seu nível já gostaram de si (sem revelar quem)."""
    if not user.has_active_level:
        return {"count": 0}
    mine = select(Swipe.to_id).where(Swipe.from_id == user.id)
    count = db.scalar(
        select(func.count())
        .select_from(Swipe)
        .join(User, User.id == Swipe.from_id)
        .where(
            Swipe.to_id == user.id,
            Swipe.liked.is_(True),
            Swipe.from_id.not_in(mine),
            compatible_filter(user),
        )
    )
    return {"count": count or 0}
