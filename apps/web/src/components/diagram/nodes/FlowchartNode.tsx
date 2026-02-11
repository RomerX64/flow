import { memo } from 'react'
import { Handle, Position, type Node, type NodeProps } from '@xyflow/react'
import { Search } from 'lucide-react'

export type FlowchartNodeData = {
  label: string
  expandable?: boolean
  description?: string
}

export type FlowchartNodeType = Node<FlowchartNodeData, 'flowchart'>

function FlowchartNode({ data, selected }: NodeProps<FlowchartNodeType>) {
  return (
    <div
      className={`
        relative min-w-[120px] rounded-lg border-2 bg-card px-4 py-3 shadow-lg transition-all
        ${selected ? 'border-primary ring-2 ring-primary/20' : 'border-border'}
        ${data.expandable ? 'cursor-pointer hover:border-primary/80' : ''}
      `}
    >
      <Handle
        type="target"
        position={Position.Top}
        className="!bg-primary !w-3 !h-3 !border-2 !border-background"
      />
      
      <div className="flex items-center gap-2">
        <span className="font-medium text-foreground text-sm">{data.label}</span>
        {data.expandable && (
          <div className="flex h-5 w-5 items-center justify-center rounded bg-primary/10">
            <Search size={12} className="text-primary" />
          </div>
        )}
      </div>
      
      {data.description && (
        <p className="mt-1 text-xs text-muted-foreground">{data.description}</p>
      )}
      
      <Handle
        type="source"
        position={Position.Bottom}
        className="!bg-primary !w-3 !h-3 !border-2 !border-background"
      />
    </div>
  )
}

export default memo(FlowchartNode)
