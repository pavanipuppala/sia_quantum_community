from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
import uuid

from app.api.dependencies import get_current_user, get_db
from app.schemas.vote import VoteCreate
from app.models.vote import Vote
from app.models.question import Question
from app.models.answer import Answer
from app.models.user import User

router = APIRouter()

@router.post("")
async def cast_vote(
    vote_in: VoteCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Check if vote exists
    query = select(Vote).filter(
        Vote.user_id == current_user.id,
        Vote.parent_type == vote_in.parent_type,
        Vote.parent_id == vote_in.parent_id
    )
    result = await db.execute(query)
    existing_vote = result.scalars().first()
    
    # Determine the parent object to update its vote count
    if vote_in.parent_type == "question":
        parent_query = select(Question).filter(Question.id == vote_in.parent_id)
    elif vote_in.parent_type == "answer":
        parent_query = select(Answer).filter(Answer.id == vote_in.parent_id)
    else:
        raise HTTPException(status_code=400, detail="Invalid parent type")
        
    parent_result = await db.execute(parent_query)
    parent_obj = parent_result.scalars().first()
    if not parent_obj:
        raise HTTPException(status_code=404, detail="Parent not found")

    if existing_vote:
        if existing_vote.value == vote_in.value:
            # Toggle vote off
            parent_obj.vote_count -= existing_vote.value
            await db.delete(existing_vote)
            await db.commit()
            return {"message": "Vote removed", "new_count": parent_obj.vote_count}
        else:
            # Change vote
            parent_obj.vote_count += (vote_in.value * 2) # e.g. -1 to 1 is +2
            existing_vote.value = vote_in.value
            await db.commit()
            return {"message": "Vote changed", "new_count": parent_obj.vote_count}
    else:
        # New vote
        new_vote = Vote(
            id=str(uuid.uuid4()),
            user_id=current_user.id,
            parent_type=vote_in.parent_type,
            parent_id=vote_in.parent_id,
            value=vote_in.value
        )
        parent_obj.vote_count += vote_in.value
        db.add(new_vote)
        await db.commit()
        return {"message": "Vote cast", "new_count": parent_obj.vote_count}
