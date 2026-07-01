from sqlalchemy.orm import DeclarativeBase, declared_attr


class CustomBase:
    """Mixin that auto-generates __tablename__ from the class name."""

    @declared_attr
    def __tablename__(cls) -> str:
        return cls.__name__.lower()


class Base(CustomBase, DeclarativeBase):
    pass
