from pydantic import BaseModel
from uuid import UUID
from datetime import datetime
from typing import Literal


class DiagramNodeData(BaseModel):
    label: str
    expandable: bool = False
    description: str | None = None


class DiagramNode(BaseModel):
    id: str
    type: str = "flowchart"
    label: str
    description: str | None = None
    expandable: bool = False
    position: dict[str, float] | None = None


class DiagramEdge(BaseModel):
    id: str
    source: str
    target: str
    label: str | None = None
    type: str = "default"


class DiagramMetadata(BaseModel):
    generated_by: Literal["openai", "gemini"]
    model: str
    generated_at: datetime
    edited_manually: bool = False


class DiagramJSON(BaseModel):
    type: Literal["flowchart", "sequence", "component", "er"]
    title: str
    nodes: list[DiagramNode]
    edges: list[DiagramEdge]
    metadata: DiagramMetadata


class DiagramCreate(BaseModel):
    diagram_type: str
    diagram_json: DiagramJSON
    title: str | None = None


class DiagramResponse(BaseModel):
    id: UUID
    conversation_id: UUID
    parent_diagram_id: UUID | None
    hierarchy_level: int
    node_reference: str | None
    diagram_type: str
    diagram_json: dict
    title: str | None
    created_at: datetime

    class Config:
        from_attributes = True


class ExpandNodeRequest(BaseModel):
    node_id: str
    context: str | None = None


class BreadcrumbItem(BaseModel):
    id: UUID
    label: str
    level: int
