from sqlalchemy import Column, String, Text, Integer, ForeignKey, Boolean, DateTime, Index
from sqlalchemy.orm import relationship
from datetime import datetime
from app.database.base_class import Base

class Question(Base):
    __tablename__ = "questions"

    id = Column(String, primary_key=True, index=True)
    title = Column(String, index=True, nullable=False)
    content = Column(Text, nullable=False) # Markdown
    author_id = Column(String, ForeignKey("users.id"), nullable=False)
    board_id = Column(String, ForeignKey("discussion_boards.id"), nullable=True)
    slug = Column(String(255), unique=True, index=True, nullable=True)
    category = Column(String, index=True, nullable=True)
    difficulty = Column(String, index=True, nullable=True)
    
    view_count = Column(Integer, default=0)
    vote_count = Column(Integer, default=0)
    status = Column(String, default="published") # draft/published/resolved
    is_deleted = Column(Boolean, default=False, nullable=False)
    
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    __table_args__ = (
        Index("idx_question_title_trgm", "title", postgresql_using="gin", postgresql_ops={"title": "gin_trgm_ops"}),
        Index("idx_question_content_trgm", "content", postgresql_using="gin", postgresql_ops={"content": "gin_trgm_ops"}),
    )

    # Relationships
    tag_relations = relationship("Tag", secondary="question_tags")

    @property
    def tags(self) -> list[str]:
        if hasattr(self, "_tags_list") and self._tags_list is not None:
            return self._tags_list
        if "tag_relations" in self.__dict__:
            return [t.name for t in self.tag_relations]
        return []

    @tags.setter
    def tags(self, value: list[str]):
        self._tags_list = value


