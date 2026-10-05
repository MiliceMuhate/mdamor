from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import or_, select
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Match, Message, User
from ..schemas import MatchOut, MessageIn, MessageOut, PublicUser
from ..security import current_user

router = APIRouter(prefix="/api/matches", tags=["matches"])


def get_match(match_id: int, user: User, db: Session) -> Match:
    match = db.get(Match, match_id)
    if not match or user.id not in (match.user_a, match.user_b):
        raise HTTPException(404, "Conversa não encontrada.")
    return match


def other_id(match: Match, user: User) -> int:
    return match.user_b if match.user_a == user.id else match.user_a


@router.get("", response_model=list[MatchOut])
def list_matches(user: User = Depends(current_user), db: Session = Depends(get_db)):
    matches = db.scalars(select(Match).where(or_(Match.user_a == user.id, Match.user_b == user.id))).all()
    out = []
    for m in matches:
        other = db.get(User, other_id(m, user))
        last = db.scalar(
            select(Message).where(Message.match_id == m.id).order_by(Message.id.desc()).limit(1)
        )
        out.append(
            MatchOut(
                id=m.id,
                user=PublicUser.model_validate(other),
                created_at=m.created_at,
                last_message=last.body if last else None,
                last_at=last.created_at if last else None,
            )
        )
    out.sort(key=lambda x: x.last_at or x.created_at, reverse=True)
    return out


@router.get("/{match_id}", response_model=MatchOut)
def match_detail(match_id: int, user: User = Depends(current_user), db: Session = Depends(get_db)):
    m = get_match(match_id, user, db)
    other = db.get(User, other_id(m, user))
    return MatchOut(
        id=m.id, user=PublicUser.model_validate(other), created_at=m.created_at, last_message=None, last_at=None
    )


@router.get("/{match_id}/messages", response_model=list[MessageOut])
def list_messages(
    match_id: int, after: int = 0, user: User = Depends(current_user), db: Session = Depends(get_db)
):
    get_match(match_id, user, db)
    return db.scalars(
        select(Message).where(Message.match_id == match_id, Message.id > after).order_by(Message.id)
    ).all()


@router.post("/{match_id}/messages", response_model=MessageOut, status_code=201)
def send_message(
    match_id: int, data: MessageIn, user: User = Depends(current_user), db: Session = Depends(get_db)
):
    get_match(match_id, user, db)
    body = data.body.strip()
    if not body:
        raise HTTPException(400, "A mensagem está vazia.")
    msg = Message(match_id=match_id, sender_id=user.id, body=body)
    db.add(msg)
    db.commit()
    return msg


@router.delete("/{match_id}", status_code=204)
def unmatch(match_id: int, user: User = Depends(current_user), db: Session = Depends(get_db)):
    m = get_match(match_id, user, db)
    for msg in db.scalars(select(Message).where(Message.match_id == m.id)).all():
        db.delete(msg)
    db.delete(m)
    db.commit()
