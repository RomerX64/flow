from uuid import UUID
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from fastapi import APIRouter, Depends, HTTPException, status
from app.db.session import get_db
from app.api.deps import VerifiedUser
from app.models.conversation import Conversation, Message
from app.models.diagram import Diagram
from app.schemas.conversation import MessageCreate, MessageResponse
from app.services.ai_service import ai_service
from loguru import logger

router = APIRouter(prefix="/chat", tags=["chat"])


@router.post("/{conversation_id}/send", response_model=dict)
async def send_message(
    conversation_id: UUID,
    data: MessageCreate,
    user: VerifiedUser,
    db: AsyncSession = Depends(get_db),
):
    """
    Send a message and get AI response with optional diagram generation.
    Returns the assistant message and any generated diagram.
    """
    # Verify conversation ownership
    conv_result = await db.execute(
        select(Conversation).where(
            Conversation.id == conversation_id,
            Conversation.user_id == user.id,
        )
    )
    conversation = conv_result.scalar_one_or_none()
    
    if not conversation:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Conversación no encontrada",
        )
    
    # Save user message
    user_message = Message(
        conversation_id=conversation_id,
        role="user",
        content=data.content,
    )
    db.add(user_message)
    await db.commit()
    
    # Get conversation history for context
    history_result = await db.execute(
        select(Message)
        .where(Message.conversation_id == conversation_id)
        .order_by(Message.created_at.asc())
        .limit(10)
    )
    history = [
        {"role": m.role, "content": m.content}
        for m in history_result.scalars().all()
    ]
    
    # Generate diagram with AI
    try:
        diagram_json, model_used = await ai_service.generate_diagram(
            prompt=data.content,
            conversation_history=history,
        )
        
        if diagram_json:
            # Create diagram record
            diagram = Diagram(
                conversation_id=conversation_id,
                diagram_type=diagram_json.type,
                diagram_json=diagram_json.model_dump(mode="json"),
                title=diagram_json.title,
                hierarchy_level=0,
            )
            db.add(diagram)
            
            # Create assistant message
            assistant_content = f"He generado un diagrama: **{diagram_json.title}**\n\nEl diagrama tiene {len(diagram_json.nodes)} componentes. Puedes hacer doble clic en cualquier nodo marcado como expandible para ver su arquitectura interna."
            assistant_message = Message(
                conversation_id=conversation_id,
                role="assistant",
                content=assistant_content,
                model_used=model_used,
            )
            db.add(assistant_message)
            await db.commit()
            await db.refresh(diagram)
            await db.refresh(assistant_message)
            
            return {
                "message": MessageResponse.model_validate(assistant_message),
                "diagram": {
                    "id": str(diagram.id),
                    "diagram_json": diagram.diagram_json,
                },
            }
        else:
            # No diagram generated, just respond
            assistant_message = Message(
                conversation_id=conversation_id,
                role="assistant",
                content="No pude generar un diagrama basado en tu descripción. ¿Podrías ser más específico sobre el sistema que quieres diseñar?",
                model_used=model_used,
            )
            db.add(assistant_message)
            await db.commit()
            await db.refresh(assistant_message)
            
            return {
                "message": MessageResponse.model_validate(assistant_message),
                "diagram": None,
            }
            
    except Exception as e:
        logger.error(f"Error generating diagram: {e}")
        
        # Save error message
        assistant_message = Message(
            conversation_id=conversation_id,
            role="assistant",
            content=f"Hubo un error al procesar tu solicitud. Por favor intenta de nuevo.",
        )
        db.add(assistant_message)
        await db.commit()
        
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error al generar el diagrama",
        )


@router.post("/{conversation_id}/regenerate/{diagram_id}", response_model=dict)
async def regenerate_diagram(
    conversation_id: UUID,
    diagram_id: UUID,
    user: VerifiedUser,
    db: AsyncSession = Depends(get_db),
):
    """Regenerate a diagram with fresh AI call"""
    # Verify ownership
    diagram_result = await db.execute(
        select(Diagram)
        .join(Conversation)
        .where(
            Diagram.id == diagram_id,
            Diagram.conversation_id == conversation_id,
            Conversation.user_id == user.id,
        )
    )
    diagram = diagram_result.scalar_one_or_none()
    
    if not diagram:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Diagrama no encontrado",
        )
    
    # Get original context from messages
    messages_result = await db.execute(
        select(Message)
        .where(Message.conversation_id == conversation_id)
        .order_by(Message.created_at.asc())
        .limit(10)
    )
    history = [
        {"role": m.role, "content": m.content}
        for m in messages_result.scalars().all()
    ]
    
    # Find original user prompt
    user_prompts = [m for m in history if m["role"] == "user"]
    if not user_prompts:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No se encontró el prompt original",
        )
    
    # Regenerate
    diagram_json, model_used = await ai_service.generate_diagram(
        prompt=user_prompts[-1]["content"],
        conversation_history=history[:-1],
        diagram_type=diagram.diagram_type,
    )
    
    if diagram_json:
        diagram.diagram_json = diagram_json.model_dump(mode="json")
        diagram.title = diagram_json.title
        await db.commit()
        await db.refresh(diagram)
        
        return {
            "success": True,
            "diagram": {
                "id": str(diagram.id),
                "diagram_json": diagram.diagram_json,
            },
        }
    
    raise HTTPException(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        detail="No se pudo regenerar el diagrama",
    )
