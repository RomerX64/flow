import uuid
from datetime import datetime
from sqlalchemy import String, DateTime, ForeignKey, Integer, JSON
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.db.session import Base


class Diagram(Base):
    __tablename__ = "diagrams"

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    conversation_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("conversations.id", ondelete="CASCADE")
    )
    parent_diagram_id: Mapped[uuid.UUID | None] = mapped_column(
        ForeignKey("diagrams.id", ondelete="CASCADE"), nullable=True
    )
    hierarchy_level: Mapped[int] = mapped_column(Integer, default=0)
    node_reference: Mapped[str | None] = mapped_column(String(255), nullable=True)
    diagram_type: Mapped[str] = mapped_column(String(50), nullable=False)  # flowchart, sequence, component, er
    diagram_json: Mapped[dict] = mapped_column(JSON, nullable=False)
    title: Mapped[str | None] = mapped_column(String(255), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=datetime.utcnow, onupdate=datetime.utcnow
    )

    # Self-referential relationship for hierarchy
    parent: Mapped["Diagram | None"] = relationship(
        "Diagram", remote_side=[id], back_populates="children"
    )
    children: Mapped[list["Diagram"]] = relationship("Diagram", back_populates="parent")
    
    # Back reference to conversation
    conversation: Mapped["Conversation"] = relationship(back_populates="diagrams")


# Forward reference
from app.models.conversation import Conversation  # noqa: E402
