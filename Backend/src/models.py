from pydantic import BaseModel, EmailStr,Field
from typing import Optional
from typing import List, Optional
from datetime import datetime

from bson import ObjectId

class UserRegister(BaseModel):
    name: str
    email: EmailStr
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    id: str
    name: str
    email: EmailStr


class DoubtCreate(BaseModel):
    title: str
    description: str
    user_id: str
    image_url: Optional[str] = None

    difficulty: Optional[str] = "normal"


class AnswerCreate(BaseModel):
    content: str


class Answer(BaseModel):
    answer_id: str
    user_id: str
    user_name:str
    content: str
    created_at: datetime

class DoubtResponse(BaseModel):
    id: str
    title: str
    description: str
    difficulty: str
    image_url: Optional[str]
    user_id: str
    user_name: str
    answers: List[Answer] = []
    created_at: datetime
    views: int = 0   # ✅ New field

    class Config:
        populate_by_name = True



