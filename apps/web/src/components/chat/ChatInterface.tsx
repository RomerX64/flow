import { useState, useRef, useEffect } from 'react'
import { Send, Loader2 } from 'lucide-react'
import { useChatStore } from '@/stores/chatStore'
import { api, type Message } from '@/lib/api'

interface ChatInterfaceProps {
  conversationId: string
}

export default function ChatInterface({ conversationId }: ChatInterfaceProps) {
  const { messages, isLoading, setMessages, addMessage, setLoading, setDiagram } = useChatStore()
  const [input, setInput] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  // Load messages on mount
  useEffect(() => {
    const loadMessages = async () => {
      try {
        const msgs = await api.getMessages(conversationId)
        setMessages(msgs)
      } catch (error) {
        console.error('Failed to load messages:', error)
      }
    }
    loadMessages()
  }, [conversationId, setMessages])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || isLoading) return

    const userMessage: Message = {
      id: Date.now().toString(),
      conversation_id: conversationId,
      role: 'user',
      content: input,
      model_used: null,
      tokens_used: null,
      created_at: new Date().toISOString(),
    }

    addMessage(userMessage)
    setInput('')
    setLoading(true)

    try {
      const response = await api.sendMessage(conversationId, input)
      addMessage(response.message)
      
      if (response.diagram) {
        setDiagram(response.diagram as any)
      }
    } catch (error) {
      console.error('Failed to send message:', error)
      addMessage({
        id: (Date.now() + 1).toString(),
        conversation_id: conversationId,
        role: 'assistant',
        content: 'Error al procesar tu mensaje. Por favor intenta de nuevo.',
        model_used: null,
        tokens_used: null,
        created_at: new Date().toISOString(),
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex h-full flex-col">
      {/* Messages */}
      <div className="flex-1 overflow-auto p-4 space-y-4">
        {messages.length === 0 ? (
          <div className="flex h-full items-center justify-center">
            <div className="text-center max-w-md">
              <p className="text-lg font-medium text-foreground">Comienza una conversación</p>
              <p className="mt-2 text-sm text-muted-foreground">
                Describe el sistema que quieres diseñar. Por ejemplo:
              </p>
              <div className="mt-4 space-y-2 text-left">
                <button
                  onClick={() => setInput("Diseña un sistema de e-commerce con carrito, pagos y gestión de inventario")}
                  className="w-full rounded-lg border border-border bg-card p-3 text-left text-sm text-foreground hover:bg-accent transition-colors"
                >
                  🛒 Sistema de e-commerce
                </button>
                <button
                  onClick={() => setInput("Crea una arquitectura para un sistema de mensajería multicanal con WhatsApp, Telegram e Instagram")}
                  className="w-full rounded-lg border border-border bg-card p-3 text-left text-sm text-foreground hover:bg-accent transition-colors"
                >
                  💬 Sistema de mensajería multicanal
                </button>
                <button
                  onClick={() => setInput("Diseña una plataforma de streaming de video con CDN, transcodificación y analytics")}
                  className="w-full rounded-lg border border-border bg-card p-3 text-left text-sm text-foreground hover:bg-accent transition-colors"
                >
                  🎬 Plataforma de streaming
                </button>
              </div>
            </div>
          </div>
        ) : (
          messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                  message.role === 'user'
                    ? 'bg-primary-500 text-white'
                    : 'bg-card border border-border text-foreground'
                }`}
              >
                <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                {message.model_used && (
                  <p className="mt-1 text-xs opacity-60">
                    Generado con {message.model_used}
                  </p>
                )}
              </div>
            </div>
          ))
        )}
        
        {isLoading && (
          <div className="flex justify-start">
            <div className="flex items-center gap-2 rounded-2xl bg-card border border-border px-4 py-3 text-muted-foreground">
              <Loader2 size={16} className="animate-spin" />
              <span className="text-sm">Generando diagrama...</span>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit} className="border-t border-border p-4">
        <div className="flex items-end gap-2">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                handleSubmit(e)
              }
            }}
            placeholder="Describe el sistema que quieres diseñar..."
            rows={1}
            className="flex-1 resize-none rounded-xl border border-input bg-background px-4 py-3 text-foreground placeholder:text-muted-foreground focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
            style={{ minHeight: '48px', maxHeight: '200px' }}
          />
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-500 text-white transition-colors hover:bg-primary-600 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Send size={20} />
          </button>
        </div>
      </form>
    </div>
  )
}
