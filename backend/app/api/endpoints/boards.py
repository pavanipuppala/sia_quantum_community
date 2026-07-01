from fastapi import APIRouter, Depends, Query, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List, Optional

from app.database.session import get_db
from app.api.dependencies import get_current_user, get_current_user_optional
from app.schemas.board import BoardCreate, BoardRead, BoardUpdate
from app.repositories.board_repo import BoardRepository
from app.models.user import User

router = APIRouter()


@router.get("", response_model=List[BoardRead])
async def get_boards(
    q: Optional[str] = Query(None, description="Search boards by name or description"),
    category: Optional[str] = Query(None, description="Filter by category"),
    difficulty: Optional[str] = Query(None, description="Filter by difficulty"),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=200),
    db: AsyncSession = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user_optional),
):
    """List all active discussion boards with optional search and filters."""
    repo = BoardRepository(db)
    boards = await repo.get_all(q=q, category=category, difficulty=difficulty, skip=skip, limit=limit)
    return boards


@router.post("", response_model=BoardRead, status_code=status.HTTP_201_CREATED)
async def create_board(
    board_in: BoardCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Create a new discussion board. Any authenticated user can create a board."""
    repo = BoardRepository(db)

    # Prevent duplicate board names
    existing = await repo.get_by_name(board_in.name)
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A board with this name already exists.",
        )

    board = await repo.create(board_in, creator_id=str(current_user.id))
    return board


@router.get("/{board_id}", response_model=BoardRead)
async def get_board(
    board_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user_optional),
):
    """Get details of a specific discussion board."""
    repo = BoardRepository(db)
    board = await repo.get_by_id(board_id)
    if not board:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Board not found")
    return board


@router.patch("/{board_id}", response_model=BoardRead)
async def update_board(
    board_id: str,
    board_in: BoardUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Update a board. Only the creator or an admin can update."""
    repo = BoardRepository(db)
    board = await repo.get_by_id(board_id)
    if not board:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Board not found")

    if str(board.creator_id) != str(current_user.id) and current_user.role != "admin":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not enough permissions")

    board = await repo.update(board, board_in)
    return board


@router.delete("/{board_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_board(
    board_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Soft-delete a board. Only the creator or an admin can delete."""
    repo = BoardRepository(db)
    board = await repo.get_by_id(board_id)
    if not board:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Board not found")

    if str(board.creator_id) != str(current_user.id) and current_user.role != "admin":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not enough permissions")

    await repo.delete(board)
