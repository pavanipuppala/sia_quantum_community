from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from typing import List
import uuid

from app.api.dependencies import get_current_user, get_db
from app.schemas.comment import CommentRead, CommentCreate, CommentUpdate
from app.models.comment import Comment
from app.models.user import User

router = APIRouter()

@router.get("/{parent_type}/{parent_id}", response_model=List[CommentRead])
async def get_comments(
    parent_type: str,
    parent_id: str,
    db: AsyncSession = Depends(get_db)
):
    query = select(Comment).filter(Comment.parent_type == parent_type, Comment.parent_id == parent_id)
    result = await db.execute(query)
    return result.scalars().all()

@router.post("", response_model=CommentRead)
async def create_comment(
    comment_in: CommentCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    db_comment = Comment(
        id=str(uuid.uuid4()),
        content=comment_in.content,
        parent_type=comment_in.parent_type,
        parent_id=comment_in.parent_id,
        author_id=current_user.id
    )
    db.add(db_comment)
    await db.commit()
    await db.refresh(db_comment)
    return db_comment

@router.put("/{comment_id}", response_model=CommentRead)
async def update_comment(
    comment_id: str,
    comment_in: CommentUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    result = await db.execute(select(Comment).filter(Comment.id == comment_id))
    comment = result.scalars().first()
    if not comment:
        raise HTTPException(status_code=404, detail="Comment not found")
        
    if comment.author_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not enough permissions")
        
    comment.content = comment_in.content
    await db.commit()
    await db.refresh(comment)
    return comment

@router.delete("/{comment_id}")
async def delete_comment(
    comment_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    result = await db.execute(select(Comment).filter(Comment.id == comment_id))
    comment = result.scalars().first()
    if not comment:
        raise HTTPException(status_code=404, detail="Comment not found")
        
    if comment.author_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not enough permissions")
        
    await db.delete(comment)
    await db.commit()
    return {"message": "Comment deleted successfully"}
