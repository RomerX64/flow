import { useCallback, useMemo, useEffect } from 'react'
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  Node,
  Edge,
  NodeTypes,
  BackgroundVariant,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import FlowchartNode from './nodes/FlowchartNode'
import { useChatStore } from '@/stores/chatStore'
import { api } from '@/lib/api'
import { Loader2 } from 'lucide-react'

interface DiagramViewerProps {
  diagramId: string | null
  onNodeExpand: (nodeId: string) => void
}

export default function DiagramViewer({ diagramId, onNodeExpand }: DiagramViewerProps) {
  const { currentDiagram, setDiagram, setBreadcrumb } = useChatStore()
  const [nodes, setNodes, onNodesChange] = useNodesState<Node>([])
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([])

  const nodeTypes: NodeTypes = useMemo(
    () => ({
      flowchart: FlowchartNode,
    }),
    []
  )

  // Convert DiagramJSON to React Flow format
  useEffect(() => {
    if (currentDiagram?.diagram_json) {
      const diagramData = currentDiagram.diagram_json
      
      // Convert nodes
      const flowNodes: Node[] = diagramData.nodes.map((node, index) => ({
        id: node.id,
        type: 'flowchart',
        position: node.position || { x: 150 + (index % 3) * 200, y: Math.floor(index / 3) * 120 },
        data: {
          label: node.label,
          expandable: node.expandable,
          description: node.description,
        },
      }))

      // Convert edges
      const flowEdges: Edge[] = diagramData.edges.map((edge) => ({
        id: edge.id,
        source: edge.source,
        target: edge.target,
        label: edge.label,
        animated: edge.type === 'async',
        style: {
          stroke: edge.type === 'error' ? '#ef4444' : 
                  edge.type === 'success' ? '#22c55e' : '#6366f1',
        },
      }))

      setNodes(flowNodes)
      setEdges(flowEdges)
    }
  }, [currentDiagram, setNodes, setEdges])

  // Load diagram and breadcrumb
  useEffect(() => {
    const loadDiagram = async () => {
      if (diagramId) {
        try {
          const [diagram, breadcrumb] = await Promise.all([
            api.getDiagram(diagramId),
            api.getBreadcrumb(diagramId),
          ])
          setDiagram(diagram)
          setBreadcrumb(breadcrumb)
        } catch (error) {
          console.error('Failed to load diagram:', error)
        }
      }
    }
    loadDiagram()
  }, [diagramId, setDiagram, setBreadcrumb])

  const handleNodeDoubleClick = useCallback(
    async (_event: React.MouseEvent, node: Node) => {
      if (node.data.expandable && currentDiagram) {
        try {
          const expandedDiagram = await api.expandNode(currentDiagram.id, node.id)
          setDiagram(expandedDiagram)
          onNodeExpand(node.id)
        } catch (error) {
          console.error('Failed to expand node:', error)
        }
      }
    },
    [currentDiagram, onNodeExpand, setDiagram]
  )

  const handleNodesChange = useCallback(
    (changes: any) => {
      onNodesChange(changes)
      // Auto-save positions would go here
    },
    [onNodesChange]
  )

  if (!currentDiagram) {
    return (
      <div className="flex h-full items-center justify-center bg-muted/30">
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary-500/10">
            <Loader2 size={24} className="text-primary-500 animate-spin" />
          </div>
          <p className="text-muted-foreground">
            Genera un diagrama en el chat para visualizarlo aquí
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="h-full w-full">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={handleNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeDoubleClick={handleNodeDoubleClick}
        nodeTypes={nodeTypes}
        fitView
        className="bg-background"
      >
        <Background variant={BackgroundVariant.Dots} gap={20} size={1} />
        <Controls className="bg-card border border-border rounded-lg" />
        <MiniMap 
          className="bg-card border border-border rounded-lg"
          nodeColor={() => '#6366f1'}
        />
      </ReactFlow>
    </div>
  )
}
