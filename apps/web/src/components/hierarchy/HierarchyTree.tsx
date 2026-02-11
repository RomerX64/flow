import { useState, useEffect } from 'react'
import { ChevronRight, ChevronDown, Circle, CircleDot, Loader2 } from 'lucide-react'
import { api, type DiagramResponse } from '@/lib/api'
import { useChatStore } from '@/stores/chatStore'

interface HierarchyNode {
  diagram: DiagramResponse
  children: HierarchyNode[]
  isExpanded: boolean
}

interface HierarchyTreeProps {
  conversationId: string
  onDiagramSelect: (diagramId: string) => void
}

export default function HierarchyTree({ conversationId, onDiagramSelect }: HierarchyTreeProps) {
  const { currentDiagram } = useChatStore()
  const [tree, setTree] = useState<HierarchyNode[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadHierarchy()
  }, [conversationId])

  const loadHierarchy = async () => {
    try {
      setIsLoading(true)
      // Get all diagrams for this conversation
      const diagrams = await api.getDiagrams(conversationId)
      
      // Build tree structure
      const root = buildTree(diagrams)
      setTree(root)
    } catch (error) {
      console.error('Failed to load hierarchy:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const buildTree = (diagrams: DiagramResponse[]): HierarchyNode[] => {
    // Create a map for quick lookup
    const map = new Map<string, HierarchyNode>()
    const roots: HierarchyNode[] = []

    // First pass: create all nodes
    diagrams.forEach((diagram) => {
      map.set(diagram.id, {
        diagram,
        children: [],
        isExpanded: true,
      })
    })

    // Second pass: build parent-child relationships
    diagrams.forEach((diagram) => {
      const node = map.get(diagram.id)!
      if (diagram.parent_diagram_id && map.has(diagram.parent_diagram_id)) {
        map.get(diagram.parent_diagram_id)!.children.push(node)
      } else if (!diagram.parent_diagram_id) {
        roots.push(node)
      }
    })

    return roots
  }

  const toggleExpand = (nodeId: string) => {
    setTree((prevTree) => {
      const toggle = (nodes: HierarchyNode[]): HierarchyNode[] => {
        return nodes.map((node) => {
          if (node.diagram.id === nodeId) {
            return { ...node, isExpanded: !node.isExpanded }
          }
          return { ...node, children: toggle(node.children) }
        })
      }
      return toggle(prevTree)
    })
  }

  const renderNode = (node: HierarchyNode, depth: number = 0): JSX.Element => {
    const isActive = currentDiagram?.id === node.diagram.id
    const hasChildren = node.children.length > 0

    return (
      <div key={node.diagram.id}>
        <button
          onClick={() => onDiagramSelect(node.diagram.id)}
          className={`group flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-sm transition-colors ${
            isActive
              ? 'bg-primary-500/10 text-primary-600 dark:text-primary-400'
              : 'text-foreground hover:bg-accent'
          }`}
          style={{ paddingLeft: `${depth * 16 + 8}px` }}
        >
          {hasChildren ? (
            <button
              onClick={(e) => {
                e.stopPropagation()
                toggleExpand(node.diagram.id)
              }}
              className="p-0.5 hover:bg-accent rounded"
            >
              {node.isExpanded ? (
                <ChevronDown size={14} className="text-muted-foreground" />
              ) : (
                <ChevronRight size={14} className="text-muted-foreground" />
              )}
            </button>
          ) : (
            <span className="w-5" />
          )}

          {isActive ? (
            <CircleDot size={12} className="text-primary-500 shrink-0" />
          ) : (
            <Circle size={12} className="text-muted-foreground shrink-0" />
          )}

          <span className="truncate">
            {node.diagram.title || `Nivel ${node.diagram.hierarchy_level}`}
          </span>

          {node.diagram.hierarchy_level > 0 && (
            <span className="ml-auto text-xs text-muted-foreground opacity-0 group-hover:opacity-100">
              L{node.diagram.hierarchy_level}
            </span>
          )}
        </button>

        {hasChildren && node.isExpanded && (
          <div className="mt-0.5">
            {node.children.map((child) => renderNode(child, depth + 1))}
          </div>
        )}
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 size={20} className="animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (tree.length === 0) {
    return (
      <div className="px-3 py-4 text-center">
        <p className="text-sm text-muted-foreground">
          No hay diagramas aún
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          Envía un mensaje para generar tu primer diagrama
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-0.5 px-2 py-2">
      {tree.map((node) => renderNode(node))}
    </div>
  )
}
