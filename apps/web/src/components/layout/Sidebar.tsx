import { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { 
  LayoutDashboard, 
  MessageSquarePlus, 
  LogOut, 
  MessageCircle,
  Loader2,
  Trash2
} from 'lucide-react'
import { useAuthStore } from '@/stores/authStore'
import { api, type Conversation } from '@/lib/api'

export default function Sidebar() {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()
  const location = useLocation()
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isCreating, setIsCreating] = useState(false)

  useEffect(() => {
    loadConversations()
  }, [])

  const loadConversations = async () => {
    try {
      setIsLoading(true)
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
      setConversations(prev => [conversation, ...prev])
      navigate(`/conversation/${conversation.id}`)
    } catch (error) {
      console.error('Failed to create conversation:', error)
    } finally {
      setIsCreating(false)
    }
  }

  const handleDeleteConversation = async (id: string, e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    
    if (!confirm('¿Eliminar esta conversación?')) return
    
    try {
      await api.deleteConversation(id)
      setConversations(prev => prev.filter(c => c.id !== id))
      
      if (location.pathname === `/conversation/${id}`) {
        navigate('/dashboard')
      }
    } catch (error) {
      console.error('Failed to delete conversation:', error)
    }
  }

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <aside className="flex h-full w-64 flex-col bg-card border-r border-border">
      {/* Logo */}
      <div className="flex h-16 items-center border-b border-border px-4">
        <Link to="/dashboard" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-primary-500 to-primary-600">
            <span className="text-lg font-bold text-white">F</span>
          </div>
          <span className="text-lg font-semibold text-foreground">Flow</span>
        </Link>
      </div>

      {/* New Conversation Button */}
      <div className="p-4">
        <button
          onClick={handleNewConversation}
          disabled={isCreating}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary-500 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-primary-600 disabled:opacity-50"
        >
          {isCreating ? (
            <Loader2 size={18} className="animate-spin" />
          ) : (
            <MessageSquarePlus size={18} />
          )}
          Nueva Conversación
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-auto px-4">
        <Link
          to="/dashboard"
          className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
            location.pathname === '/dashboard'
              ? 'bg-accent text-foreground'
              : 'text-muted-foreground hover:bg-accent hover:text-foreground'
          }`}
        >
          <LayoutDashboard size={18} />
          Dashboard
        </Link>

        {/* Conversations List */}
        <div className="mt-6">
          <h3 className="mb-2 px-3 text-xs font-medium uppercase text-muted-foreground">
            Conversaciones
          </h3>
          
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 size={20} className="animate-spin text-muted-foreground" />
            </div>
          ) : conversations.length === 0 ? (
            <p className="px-3 py-4 text-sm text-muted-foreground">
              No hay conversaciones aún
            </p>
          ) : (
            <div className="space-y-1">
              {conversations.map((conv) => (
                <Link
                  key={conv.id}
                  to={`/conversation/${conv.id}`}
                  className={`group flex items-center justify-between rounded-lg px-3 py-2 text-sm transition-colors ${
                    location.pathname === `/conversation/${conv.id}`
                      ? 'bg-accent text-foreground'
                      : 'text-muted-foreground hover:bg-accent hover:text-foreground'
                  }`}
                >
                  <div className="flex items-center gap-2 truncate">
                    <MessageCircle size={16} />
                    <span className="truncate">{conv.title || 'Sin título'}</span>
                  </div>
                  <button
                    onClick={(e) => handleDeleteConversation(conv.id, e)}
                    className="opacity-0 group-hover:opacity-100 p-1 hover:bg-destructive/20 rounded transition-all"
                  >
                    <Trash2 size={14} className="text-destructive" />
                  </button>
                </Link>
              ))}
            </div>
          )}
        </div>
      </nav>

      {/* User Section */}
      <div className="border-t border-border p-4">
        <div className="mb-3 truncate text-sm text-muted-foreground">
          {user?.email}
        </div>
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
        >
          <LogOut size={18} />
          Cerrar Sesión
        </button>
      </div>
    </aside>
  )
}
