import { ChevronRight, Home } from 'lucide-react'
import type { BreadcrumbItem as BreadcrumbItemType } from '@/lib/api'

interface BreadcrumbProps {
  items: BreadcrumbItemType[]
  onNavigate?: (id: string) => void
}

export default function Breadcrumb({ items, onNavigate }: BreadcrumbProps) {
  if (items.length === 0) {
    return (
      <nav className="flex items-center gap-1 text-sm text-muted-foreground">
        <Home size={14} />
        <span>Sin diagrama</span>
      </nav>
    )
  }

  return (
    <nav className="flex items-center gap-1 text-sm flex-wrap">
      {items.map((item, index) => (
        <div key={item.id} className="flex items-center">
          {index > 0 && (
            <ChevronRight size={14} className="mx-1 text-muted-foreground" />
          )}
          <button
            onClick={() => onNavigate?.(item.id)}
            className={`rounded px-2 py-1 transition-colors ${
              index === items.length - 1
                ? 'font-medium text-foreground bg-accent'
                : 'text-muted-foreground hover:bg-accent hover:text-foreground'
            }`}
          >
            {item.label}
          </button>
        </div>
      ))}
    </nav>
  )
}
