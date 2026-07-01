from pydantic import BaseModel, ConfigDict
from typing import Optional

class ProfileBase(BaseModel):
    avatar_url: Optional[str] = None
    cover_image_url: Optional[str] = None
    bio: Optional[str] = None
    institution: Optional[str] = None
    location: Optional[str] = None
    website: Optional[str] = None
    skills: Optional[str] = None
    interests: Optional[str] = None
    followers_count: Optional[int] = None
    following_count: Optional[int] = None
    is_private: bool = False

from datetime import datetime

class ProfileOut(ProfileBase):
    id: str
    user_id: str
    learning_rank: str
    learning_points: int
    questions_asked: int
    answers_given: int
    verified_answers: int
    username: str
    full_name: Optional[str] = None
    email: str
    joined_date: datetime
    badges: Optional[list[dict]] = None
    model_config = ConfigDict(from_attributes=True)

class ProfileCreate(ProfileBase):
    pass

class ProfileUpdate(ProfileBase):
    full_name: Optional[str] = None
