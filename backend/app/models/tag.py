from sqlalchemy import Column, String, ForeignKey, Table
from app.database.base_class import Base

# Association table for Question-Tag many-to-many relationship
question_tags = Table(
    "question_tags",
    Base.metadata,
    Column("question_id", String, ForeignKey("questions.id", ondelete="CASCADE"), primary_key=True),
    Column("tag_id", String, ForeignKey("tags.id", ondelete="CASCADE"), primary_key=True)
)

class Tag(Base):
    __tablename__ = "tags"

    id = Column(String, primary_key=True, index=True)
    name = Column(String(50), unique=True, index=True, nullable=False)
