from datetime import datetime
from langchain_openai import ChatOpenAI
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.messages import HumanMessage, SystemMessage, AIMessage
from app.core.config import settings
from app.schemas.diagram import DiagramJSON, DiagramNode, DiagramEdge, DiagramMetadata
from loguru import logger


class AIService:
    """Orchestrates LLM calls for diagram generation with fallback strategy"""
    
    def __init__(self):
        self.openai_model = None
        self.gemini_model = None
        self._init_models()
    
    def _init_models(self):
        """Initialize LLM clients"""
        if settings.OPENAI_API_KEY:
            self.openai_model = ChatOpenAI(
                model=settings.OPENAI_MODEL,
                api_key=settings.OPENAI_API_KEY,
                temperature=0.7,
            )
            logger.info(f"OpenAI model initialized: {settings.OPENAI_MODEL}")
        
        if settings.GEMINI_API_KEY:
            self.gemini_model = ChatGoogleGenerativeAI(
                model=settings.GEMINI_MODEL,
                google_api_key=settings.GEMINI_API_KEY,
                temperature=0.7,
            )
            logger.info(f"Gemini model initialized: {settings.GEMINI_MODEL}")
    
    def _get_system_prompt(self, diagram_type: str = "flowchart") -> str:
        """Get system prompt for diagram generation"""
        return f"""Eres un experto en diseño de sistemas y arquitectura de software. 
Tu tarea es generar diagramas de tipo {diagram_type} basados en la descripción del usuario.

IMPORTANTE: Debes responder SOLO con un JSON válido que siga este esquema exacto:
{{
  "type": "{diagram_type}",
  "title": "Título descriptivo del diagrama",
  "nodes": [
    {{
      "id": "node_1",
      "type": "process",
      "label": "Nombre del nodo",
      "description": "Descripción opcional",
      "expandable": true
    }}
  ],
  "edges": [
    {{
      "id": "edge_1",
      "source": "node_1",
      "target": "node_2",
      "label": "Etiqueta opcional"
    }}
  ]
}}

Tipos de nodo válidos: process, decision, start, end, actor, component, entity
Tipos de edge válidos: default, success, error, async

Reglas:
1. Marca como "expandable": true los nodos que podrían tener arquitectura interna
2. Usa IDs únicos para nodos y edges
3. Conecta los nodos de forma lógica
4. Mantén los diagramas claros y no demasiado complejos (máximo 10-15 nodos)
5. Detecta el idioma del usuario y usa el mismo idioma para los labels

NO incluyas texto adicional, SOLO el JSON."""

    def _get_expand_prompt(self, node_label: str, parent_context: str) -> str:
        """Get prompt for expanding a node"""
        return f"""Expande el componente "{node_label}" mostrando su arquitectura interna.

Contexto del sistema padre:
{parent_context}

Genera un diagrama detallado que muestre los subcomponentes internos de "{node_label}".
Cada subcomponente debe ser coherente con el sistema padre.
Marca como expandable los componentes que podrían tener más detalle."""

    async def generate_diagram(
        self,
        prompt: str,
        conversation_history: list[dict] | None = None,
        diagram_type: str = "flowchart",
    ) -> tuple[DiagramJSON | None, str]:
        """
        Generate a diagram from user prompt.
        Returns (diagram_json, model_used) or (None, error_message)
        """
        messages = [
            SystemMessage(content=self._get_system_prompt(diagram_type)),
        ]
        
        # Add conversation history (last 5 messages)
        if conversation_history:
            for msg in conversation_history[-5:]:
                if msg["role"] == "user":
                    messages.append(HumanMessage(content=msg["content"]))
                elif msg["role"] == "assistant":
                    messages.append(AIMessage(content=msg["content"]))
        
        # Add current prompt
        messages.append(HumanMessage(content=prompt))
        
        # Try OpenAI first
        if self.openai_model:
            try:
                response = await self.openai_model.ainvoke(messages)
                diagram = self._parse_diagram_response(response.content, "openai", settings.OPENAI_MODEL)
                if diagram:
                    return diagram, settings.OPENAI_MODEL
            except Exception as e:
                logger.warning(f"OpenAI failed: {e}")
        
        # Fallback to Gemini
        if self.gemini_model:
            try:
                response = await self.gemini_model.ainvoke(messages)
                diagram = self._parse_diagram_response(response.content, "gemini", settings.GEMINI_MODEL)
                if diagram:
                    return diagram, settings.GEMINI_MODEL
            except Exception as e:
                logger.warning(f"Gemini failed: {e}")
        
        return None, "No hay modelos de IA configurados o todos fallaron"

    async def expand_node(
        self,
        parent_diagram: dict,
        node_id: str,
        context: str | None = None,
    ) -> tuple[DiagramJSON | None, str]:
        """Generate a child diagram for node expansion"""
        # Find the node in parent
        nodes = parent_diagram.get("nodes", [])
        node = next((n for n in nodes if n.get("id") == node_id), None)
        
        if not node:
            return None, f"Nodo {node_id} no encontrado"
        
        node_label = node.get("label", node_id)
        parent_title = parent_diagram.get("title", "Sistema")
        parent_context = context or f"Diagrama: {parent_title}"
        
        prompt = self._get_expand_prompt(node_label, parent_context)
        return await self.generate_diagram(
            prompt=prompt,
            diagram_type=parent_diagram.get("type", "flowchart"),
        )

    def _parse_diagram_response(
        self, 
        content: str, 
        provider: str, 
        model: str
    ) -> DiagramJSON | None:
        """Parse LLM response into DiagramJSON"""
        import json
        
        try:
            # Try to extract JSON from response
            content = content.strip()
            
            # Handle markdown code blocks
            if content.startswith("```"):
                lines = content.split("\n")
                content = "\n".join(lines[1:-1])
            
            data = json.loads(content)
            
            # Build DiagramJSON
            nodes = [
                DiagramNode(
                    id=n["id"],
                    type=n.get("type", "process"),
                    label=n["label"],
                    description=n.get("description"),
                    expandable=n.get("expandable", False),
                    position=n.get("position"),
                )
                for n in data.get("nodes", [])
            ]
            
            edges = [
                DiagramEdge(
                    id=e["id"],
                    source=e["source"],
                    target=e["target"],
                    label=e.get("label"),
                    type=e.get("type", "default"),
                )
                for e in data.get("edges", [])
            ]
            
            return DiagramJSON(
                type=data.get("type", "flowchart"),
                title=data.get("title", "Diagrama"),
                nodes=nodes,
                edges=edges,
                metadata=DiagramMetadata(
                    generated_by=provider,
                    model=model,
                    generated_at=datetime.utcnow(),
                    edited_manually=False,
                ),
            )
        except Exception as e:
            logger.error(f"Failed to parse diagram response: {e}")
            return None


# Singleton instance
ai_service = AIService()
