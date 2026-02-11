from uuid import UUID
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from fastapi import APIRouter, Depends, HTTPException, status
from app.db.session import get_db
from app.api.deps import VerifiedUser
from app.models.conversation import Conversation
from app.models.diagram import Diagram
from app.schemas.diagram import (
    DiagramResponse,
    ExpandNodeRequest,
    BreadcrumbItem,
)

router = APIRouter(prefix="/diagrams", tags=["diagrams"])


@router.get("/conversation/{conversation_id}", response_model=list[DiagramResponse])
async def get_diagrams_by_conversation(
    conversation_id: UUID,
    user: VerifiedUser,
    db: AsyncSession = Depends(get_db),
    level: int | None = None,
):
    """Get all diagrams in a conversation, optionally filtered by hierarchy level"""
    # Verify ownership
    conv_result = await db.execute(
        select(Conversation).where(
            Conversation.id == conversation_id,
            Conversation.user_id == user.id,
        )
    )
    if not conv_result.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Conversación no encontrada",
        )
    
    # Build query
    query = select(Diagram).where(Diagram.conversation_id == conversation_id)
    if level is not None:
        query = query.where(Diagram.hierarchy_level == level)
    query = query.order_by(Diagram.created_at.asc())
    
    result = await db.execute(query)
    diagrams = result.scalars().all()
    return [DiagramResponse.model_validate(d) for d in diagrams]


@router.get("/{diagram_id}", response_model=DiagramResponse)
async def get_diagram(
    diagram_id: UUID,
    user: VerifiedUser,
    db: AsyncSession = Depends(get_db),
):
    """Get a specific diagram"""
    result = await db.execute(
        select(Diagram)
        .join(Conversation)
        .where(
            Diagram.id == diagram_id,
            Conversation.user_id == user.id,
        )
    )
    diagram = result.scalar_one_or_none()
    
    if not diagram:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Diagrama no encontrado",
        )
    
    return diagram


@router.get("/{diagram_id}/children", response_model=list[DiagramResponse])
async def get_child_diagrams(
    diagram_id: UUID,
    user: VerifiedUser,
    db: AsyncSession = Depends(get_db),
):
    """Get all child diagrams (drill-down results)"""
    # Verify ownership
    parent_result = await db.execute(
        select(Diagram)
        .join(Conversation)
        .where(
            Diagram.id == diagram_id,
            Conversation.user_id == user.id,
        )
    )
    if not parent_result.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Diagrama no encontrado",
        )
    
    # Get children
    result = await db.execute(
        select(Diagram)
        .where(Diagram.parent_diagram_id == diagram_id)
        .order_by(Diagram.created_at.asc())
    )
    children = result.scalars().all()
    return [DiagramResponse.model_validate(d) for d in children]


@router.get("/{diagram_id}/breadcrumb", response_model=list[BreadcrumbItem])
async def get_breadcrumb(
    diagram_id: UUID,
    user: VerifiedUser,
    db: AsyncSession = Depends(get_db),
):
    """Get breadcrumb navigation path for a diagram"""
    # Build path from current diagram to root
    breadcrumb = []
    current_id = diagram_id
    
    while current_id:
        result = await db.execute(
            select(Diagram)
            .join(Conversation)
            .where(
                Diagram.id == current_id,
                Conversation.user_id == user.id,
            )
        )
        diagram = result.scalar_one_or_none()
        
        if not diagram:
            break
            
        breadcrumb.insert(0, BreadcrumbItem(
            id=diagram.id,
            label=diagram.title or f"Nivel {diagram.hierarchy_level}",
            level=diagram.hierarchy_level,
        ))
        current_id = diagram.parent_diagram_id
    
    return breadcrumb


@router.post("/{diagram_id}/expand", response_model=DiagramResponse)
async def expand_node(
    diagram_id: UUID,
    data: ExpandNodeRequest,
    user: VerifiedUser,
    db: AsyncSession = Depends(get_db),
):
    """Expand a node to create a child diagram (drill-down)"""
    # Get parent diagram
    result = await db.execute(
        select(Diagram)
        .join(Conversation)
        .where(
            Diagram.id == diagram_id,
            Conversation.user_id == user.id,
        )
    )
    parent = result.scalar_one_or_none()
    
    if not parent:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Diagrama no encontrado",
        )
    
    # Check if node exists in parent diagram
    nodes = parent.diagram_json.get("nodes", [])
    node = next((n for n in nodes if n.get("id") == data.node_id), None)
    
    if not node:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Nodo '{data.node_id}' no encontrado en el diagrama",
        )
    
    if not node.get("expandable", False):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"El nodo '{data.node_id}' no es expandible",
        )
    
    # Check if already expanded
    existing = await db.execute(
        select(Diagram).where(
            Diagram.parent_diagram_id == diagram_id,
            Diagram.node_reference == data.node_id,
        )
    )
    if existing.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"El nodo '{data.node_id}' ya fue expandido",
        )
    
    # TODO: Call AI service to generate child diagram
    # For now, create a placeholder
    child_diagram = Diagram(
        conversation_id=parent.conversation_id,
        parent_diagram_id=parent.id,
        hierarchy_level=parent.hierarchy_level + 1,
        node_reference=data.node_id,
        diagram_type=parent.diagram_type,
        title=f"Expansión: {node.get('label', data.node_id)}",
        diagram_json={
            "type": parent.diagram_type,
            "title": f"Detalle de {node.get('label', data.node_id)}",
            "nodes": [],
            "edges": [],
            "metadata": {
                "generated_by": "placeholder",
                "model": "pending",
                "generated_at": None,
                "edited_manually": False,
            }
        }
    )
    
    db.add(child_diagram)
    await db.commit()
    await db.refresh(child_diagram)
    
    return child_diagram


@router.patch("/{diagram_id}/nodes", response_model=DiagramResponse)
async def update_diagram_nodes(
    diagram_id: UUID,
    nodes: list[dict],
    user: VerifiedUser,
    db: AsyncSession = Depends(get_db),
):
    """Update node positions (drag-and-drop editing)"""
    result = await db.execute(
        select(Diagram)
        .join(Conversation)
        .where(
            Diagram.id == diagram_id,
            Conversation.user_id == user.id,
        )
    )
    diagram = result.scalar_one_or_none()
    
    if not diagram:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Diagrama no encontrado",
        )
    
    # Update nodes in diagram_json
    diagram_json = dict(diagram.diagram_json)
    diagram_json["nodes"] = nodes
    diagram_json["metadata"]["edited_manually"] = True
    diagram.diagram_json = diagram_json
    
    await db.commit()
    await db.refresh(diagram)
    
    return diagram
