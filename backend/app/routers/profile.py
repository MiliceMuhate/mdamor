import uuid
from pathlib import Path

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from sqlalchemy.orm import Session

from ..database import BASE_DIR, get_db
from ..models import User
from ..schemas import MeOut, ProfileUpdate
from ..security import current_user

router = APIRouter(prefix="/api/me", tags=["perfil"])

UPLOAD_DIR = BASE_DIR / "uploads"
UPLOAD_DIR.mkdir(exist_ok=True)
ALLOWED = {"image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp"}
MAX_BYTES = 5 * 1024 * 1024


@router.get("", response_model=MeOut)
def me(user: User = Depends(current_user)):
    return user


@router.patch("", response_model=MeOut)
def update_me(data: ProfileUpdate, user: User = Depends(current_user), db: Session = Depends(get_db)):
    for field, value in data.model_dump(exclude_unset=True).items():
        if value is not None:
            setattr(user, field, value.strip() if isinstance(value, str) else value)
    db.commit()
    return user


@router.post("/photo", response_model=MeOut)
async def upload_photo(
    file: UploadFile = File(...),
    user: User = Depends(current_user),
    db: Session = Depends(get_db),
):
    ext = ALLOWED.get(file.content_type or "")
    if not ext:
        raise HTTPException(400, "Usa uma imagem JPG, PNG ou WEBP.")
    content = await file.read(MAX_BYTES + 1)
    if len(content) > MAX_BYTES:
        raise HTTPException(400, "A imagem deve ter no máximo 5 MB.")

    filename = f"{uuid.uuid4().hex}{ext}"
    (UPLOAD_DIR / filename).write_bytes(content)

    if user.photo and user.photo.startswith("/uploads/"):
        old = UPLOAD_DIR / Path(user.photo).name
        old.unlink(missing_ok=True)

    user.photo = f"/uploads/{filename}"
    db.commit()
    return user
