import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, MessageCircle, Loader2, Sparkles, GitBranch, MousePointer } from 'lucide-react'
import { api, type Conversation } from '@/lib/api'
import { useAuthStore } from '@/stores/authStore'

export default function Dashboard() {
  const { user } = useAuthStore()
  const navigate = useNavigate()
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isCreating, setIsCreating] = useState(false)

  useEffect(() => {
    loadConversations()
  }, [])

  const loadConversations = async () => {
    try {
      const response = await api.getConversations()
      setConversations(response.conversations)
    } catch (error) {
      console.error('Failed to load conversations:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleNewConversation = async () => {
    try {
      setIsCreating(true)
      const conversation = await api.createConversation()
      navigate(`/conversation/${conversation.id}`)
    } catch (error) {
      console.error('Failed to create conversation:', error)
    } finally {
      setIsCreating(false)
    }
  }

  const features = [
    {
      icon: Sparkles,
      title: 'IA Conversacional',
      description: 'Describe tu sistema en lenguaje natural y genera diagramas automáticamente',
    },
    {
      icon: GitBranch,
      title: 'Jerarquía Infinita',
      description: 'Haz drill-down en cualquier componente para explorar su arquitectura interna',
    },
    {
      icon: MousePointer,
      title: 'Edición Visual',
      description: 'Arrastra y suelta nodos para personalizar el layout de tus diagramas',
    },
  ]

  return (
    <div className="h-full overflow-auto p-4 md:p-8">
      <div className="mx-auto max-w-5xl">
        {/* Welcome Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-foreground md:text-3xl">
            ¡Hola{user?.email ? `, ${user.email.split('@')[0]}` : ''}! 👋
          </h1>
          <p className="mt-2 text-muted-foreground">
            ¿Qué sistema quieres diseñar hoy?
          </p>
        </div>

        {/* New Conversation Card */}
        <button
          onClick={handleNewConversation}
          disabled={isCreating}
          className="group mb-8 w-full rounded-2xl border-2 border-dashed border-border bg-card p-6 text-left transition-all hover:border-primary-500/50 hover:bg-primary-500/5 disabled:opacity-50 md:p-8"
        >
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary-500/10 text-primary-500 transition-transform group-hover:scale-110">
              {isCreating ? (
                <Loader2 size={24} className="animate-spin" />
              ) : (
                <Plus size={24} />
              )}
            </div>
            <div>
              <h2 className="text-lg font-semibold text-foreground">Nueva Conversación</h2>
              <p className="text-sm text-muted-foreground">
                Comienza a diseñar un nuevo sistema con IA
              </p>
            </div>
          </div>
        </button>

        {/* Features */}
        <div className="mb-8 grid gap-4 sm:grid-cols-3">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="rounded-xl border border-border bg-card p-4 md:p-5"
            >
              <feature.icon size={24} className="mb-3 text-primary-500" />
              <h3 className="font-semibold text-foreground">{feature.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{feature.description}</p>
            </div>
          ))}
        </div>

        {/* Recent Conversations */}
        <div>
          <h2 className="mb-4 text-lg font-semibold text-foreground">
            Conversaciones Recientes
          </h2>

          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 size={24} className="animate-spin text-muted-foreground" />
            </div>
          ) : conversations.length === 0 ? (
            <div className="rounded-xl border border-border bg-card p-8 text-center">
              <MessageCircle size={32} className="mx-auto mb-3 text-muted-foreground" />
              <p className="text-muted-foreground">
                No tienes conversaciones aún
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                Crea tu primera conversación para empezar
              </p>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {conversations.slice(0, 6).map((conv) => (
                <button
                  key={conv.id}
                  onClick={() => navigate(`/conversation/${conv.id}`)}
                  className="flex items-center gap-3 rounded-xl border border-border bg-card p-4 text-left transition-colors hover:bg-accent"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary-500/10">
                    <MessageCircle size={18} className="text-primary-500" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-foreground">
                      {conv.title || 'Sin título'}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(conv.updated_at).toLocaleDateString('es-ES', {
                        day: 'numeric',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
