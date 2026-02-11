import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { PanelLeftClose, PanelLeft, Loader2 } from 'lucide-react'
import ChatInterface from '@/components/chat/ChatInterface'
import DiagramViewer from '@/components/diagram/DiagramViewer'
import Breadcrumb from '@/components/hierarchy/Breadcrumb'
import HierarchyTree from '@/components/hierarchy/HierarchyTree'
import { useChatStore } from '@/stores/chatStore'
import { api } from '@/lib/api'

export default function Conversation() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { 
    currentConversation, 
    currentDiagram,
    breadcrumb,
    setConversation, 
    setDiagram,
    setBreadcrumb,
    reset 
  } = useChatStore()
  const [isLoading, setIsLoading] = useState(true)
  const [showHierarchy, setShowHierarchy] = useState(true)
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768)

  // Handle responsive
  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 768
      setIsMobile(mobile)
      if (mobile) setShowHierarchy(false)
    }
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  // Load conversation on mount
  useEffect(() => {
    const loadConversation = async () => {
      if (!id) return
      
      try {
        setIsLoading(true)
        const conversation = await api.getConversation(id)
        setConversation(conversation)
        
        // Load root diagrams
        const diagrams = await api.getDiagrams(id, 0)
        if (diagrams.length > 0) {
          setDiagram(diagrams[0])
          const crumbs = await api.getBreadcrumb(diagrams[0].id)
          setBreadcrumb(crumbs)
        }
      } catch (error) {
        console.error('Failed to load conversation:', error)
        navigate('/dashboard')
      } finally {
        setIsLoading(false)
      }
    }
    
    loadConversation()
    
    return () => {
      reset()
    }
  }, [id, navigate, setConversation, setDiagram, setBreadcrumb, reset])

  const handleDiagramSelect = async (diagramId: string) => {
    try {
      const diagram = await api.getDiagram(diagramId)
      setDiagram(diagram)
      const crumbs = await api.getBreadcrumb(diagramId)
      setBreadcrumb(crumbs)
    } catch (error) {
      console.error('Failed to load diagram:', error)
    }
  }

  const handleNodeExpand = async () => {
    if (currentDiagram) {
      const crumbs = await api.getBreadcrumb(currentDiagram.id)
      setBreadcrumb(crumbs)
    }
  }

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 size={32} className="animate-spin text-primary-500" />
      </div>
    )
  }

  return (
    <div className="flex h-full">
      {/* Chat Panel - Full width on mobile */}
      <div className={`flex flex-col border-r border-border ${isMobile ? 'w-full' : 'w-1/2 md:w-2/5'}`}>
        <div className="flex items-center justify-between border-b border-border px-4 py-2">
          <h2 className="font-semibold text-foreground truncate">
            {currentConversation?.title || 'Nueva Conversación'}
          </h2>
          {isMobile && currentDiagram && (
            <button
              onClick={() => setShowHierarchy(true)}
              className="p-2 rounded-lg hover:bg-accent"
            >
              Ver Diagrama
            </button>
          )}
        </div>
        <ChatInterface conversationId={id!} />
      </div>

      {/* Diagram Panel - Hidden on mobile */}
      {!isMobile && (
        <div className="flex flex-1 flex-col">
          {/* Header with Breadcrumb and Hierarchy Toggle */}
          <div className="flex items-center gap-2 border-b border-border px-4 py-2">
            <button
              onClick={() => setShowHierarchy(!showHierarchy)}
              className="p-1.5 rounded-lg hover:bg-accent transition-colors"
              title={showHierarchy ? 'Ocultar jerarquía' : 'Mostrar jerarquía'}
            >
              {showHierarchy ? <PanelLeftClose size={18} /> : <PanelLeft size={18} />}
            </button>
            <div className="flex-1">
              <Breadcrumb 
                items={breadcrumb} 
                onNavigate={handleDiagramSelect} 
              />
            </div>
          </div>

          {/* Content Area */}
          <div className="flex flex-1 overflow-hidden">
            {/* Hierarchy Tree Panel */}
            {showHierarchy && (
              <div className="w-56 shrink-0 overflow-auto border-r border-border bg-muted/30">
                <div className="border-b border-border px-3 py-2">
                  <h3 className="text-xs font-medium uppercase text-muted-foreground">
                    Jerarquía
                  </h3>
                </div>
                <HierarchyTree 
                  conversationId={id!}
                  onDiagramSelect={handleDiagramSelect}
                />
              </div>
            )}

            {/* Diagram Viewer */}
            <div className="flex-1">
              <DiagramViewer 
                diagramId={currentDiagram?.id || null}
                onNodeExpand={handleNodeExpand}
              />
            </div>
          </div>
        </div>
      )}

      {/* Mobile Diagram Modal */}
      {isMobile && showHierarchy && (
        <div className="fixed inset-0 z-50 bg-background">
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between border-b border-border px-4 py-2">
              <Breadcrumb 
                items={breadcrumb} 
                onNavigate={handleDiagramSelect} 
              />
              <button
                onClick={() => setShowHierarchy(false)}
                className="p-2 rounded-lg hover:bg-accent"
              >
                Volver al Chat
              </button>
            </div>
            <div className="flex-1">
              <DiagramViewer 
                diagramId={currentDiagram?.id || null}
                onNodeExpand={handleNodeExpand}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
