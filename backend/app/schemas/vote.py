from pydantic import BaseModel, ConfigDict
from typing import Optional

class VoteBase(BaseModel):
    parent_type: str
    parent_id: str
    value: int

class VoteOut(VoteBase):
    id: str
    user_id: str
    model_config = ConfigDict(from_attributes=True)

class VoteCreate(VoteBase):
    pass
