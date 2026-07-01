from pydantic import BaseModel, EmailStr, ConfigDict
from typing import Optional

class UserBase(BaseModel):
    email: EmailStr
    username: str
    full_name: Optional[str] = None
    role: str = "student"
    learning_points: int = 0
    learning_rank: str = "Beginner"

class UserCreate(UserBase):
    password: str

class UserRead(UserBase):
    id: str

    model_config = ConfigDict(from_attributes=True)
