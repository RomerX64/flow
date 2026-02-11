import { create } from 'zustand'
import type { Conversation, Message, DiagramResponse, BreadcrumbItem } from '@/lib/api'

interface ChatState {
  // Current conversation
  currentConversation: Conversation | null
  messages: Message[]
  isLoading: boolean
  
  // Current diagram
  currentDiagram: DiagramResponse | null
  breadcrumb: BreadcrumbItem[]
  
  // Actions
  setConversation: (conversation: Conversation | null) => void
  setMessages: (messages: Message[]) => void
  addMessage: (message: Message) => void
  setLoading: (loading: boolean) => void
  setDiagram: (diagram: DiagramResponse | null) => void
  setBreadcrumb: (breadcrumb: BreadcrumbItem[]) => void
  reset: () => void
}

export const useChatStore = create<ChatState>((set) => ({
  currentConversation: null,
  messages: [],
  isLoading: false,
  currentDiagram: null,
  breadcrumb: [],

  setConversation: (conversation) => set({ currentConversation: conversation }),
  setMessages: (messages) => set({ messages }),
  addMessage: (message) => set((state) => ({ messages: [...state.messages, message] })),
  setLoading: (isLoading) => set({ isLoading }),
  setDiagram: (currentDiagram) => set({ currentDiagram }),
  setBreadcrumb: (breadcrumb) => set({ breadcrumb }),
  reset: () => set({
    currentConversation: null,
    messages: [],
    isLoading: false,
    currentDiagram: null,
    breadcrumb: [],
  }),
}))
