from datetime import datetime
from typing import Literal

from pydantic import BaseModel, EmailStr, Field

Gender = Literal["M", "F"]
Interest = Literal["M", "F", "todos"]
LevelKey = Literal["povao", "aguenta", "fofinhos"]
PayMethod = Literal["mpesa", "emola"]


class RegisterIn(BaseModel):
    name: str = Field(min_length=2, max_length=80)
    email: EmailStr
    password: str = Field(min_length=6, max_length=128)
    age: int = Field(ge=18, le=99)
    gender: Gender
    interested_in: Interest
    city: str = Field(default="Maputo", max_length=80)
    bio: str = Field(default="", max_length=500)


class LoginIn(BaseModel):
    email: EmailStr
    password: str


class ProfileUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=80)
    age: int | None = Field(default=None, ge=18, le=99)
    interested_in: Interest | None = None
    city: str | None = Field(default=None, max_length=80)
    bio: str | None = Field(default=None, max_length=500)


class PublicUser(BaseModel):
    id: int
    name: str
    age: int
    gender: str
    city: str
    bio: str
    photo: str | None
    level: str | None

    model_config = {"from_attributes": True}


class MeOut(PublicUser):
    email: str
    interested_in: str
    level_expires_at: datetime | None
    has_active_level: bool


class AuthOut(BaseModel):
    token: str
    user: MeOut


class LevelOut(BaseModel):
    key: str
    name: str
    price: int
    tagline: str
    perks: list[str]


class PaymentIn(BaseModel):
    level: LevelKey
    method: PayMethod
    phone: str = Field(pattern=r"^(\+?258)?8[2-7]\d{7}$")


class PaymentOut(BaseModel):
    id: int
    level: str
    amount: int
    method: str
    phone: str
    reference: str
    status: str
    created_at: datetime

    model_config = {"from_attributes": True}


class SwipeIn(BaseModel):
    target_id: int
    liked: bool


class SwipeOut(BaseModel):
    matched: bool
    match_id: int | None = None
    user: PublicUser | None = None


class MatchOut(BaseModel):
    id: int
    user: PublicUser
    created_at: datetime
    last_message: str | None
    last_at: datetime | None


class MessageIn(BaseModel):
    body: str = Field(min_length=1, max_length=1000)


class MessageOut(BaseModel):
    id: int
    sender_id: int
    body: str
    created_at: datetime

    model_config = {"from_attributes": True}
