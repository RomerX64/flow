import { useAuthStore } from '@/stores/authStore'

const API_BASE = '/api/v1'

interface RequestOptions extends RequestInit {
  skipAuth?: boolean
}

class ApiClient {
  private getHeaders(skipAuth = false): HeadersInit {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    }

    if (!skipAuth) {
      const token = useAuthStore.getState().token
      if (token) {
        headers['Authorization'] = `Bearer ${token}`
      }
    }

    return headers
  }

  async request<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
    const { skipAuth, ...fetchOptions } = options
    const url = `${API_BASE}${endpoint}`

    const response = await fetch(url, {
      ...fetchOptions,
      headers: {
        ...this.getHeaders(skipAuth),
        ...fetchOptions.headers,
      },
    })

    if (response.status === 401) {
      useAuthStore.getState().logout()
      window.location.href = '/login'
      throw new Error('Sesión expirada')
    }

    if (!response.ok) {
      const error = await response.json().catch(() => ({}))
      throw new Error(error.detail || `Error ${response.status}`)
    }

    if (response.status === 204) {
      return {} as T
    }

    return response.json()
  }

  // Auth
  async register(email: string, password: string) {
    return this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
      skipAuth: true,
    })
  }

  async login(email: string, password: string) {
    return this.request<{ user: User; access_token: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
      skipAuth: true,
    })
  }

  // Conversations
  async getConversations() {
    return this.request<{ conversations: Conversation[]; total: number }>('/conversations')
  }

  async createConversation(title?: string) {
    return this.request<Conversation>('/conversations', {
      method: 'POST',
      body: JSON.stringify({ title }),
    })
  }

  async getConversation(id: string) {
    return this.request<Conversation>(`/conversations/${id}`)
  }

  async deleteConversation(id: string) {
    return this.request(`/conversations/${id}`, { method: 'DELETE' })
  }

  async getMessages(conversationId: string) {
    return this.request<Message[]>(`/conversations/${conversationId}/messages`)
  }

  // Chat
  async sendMessage(conversationId: string, content: string) {
    return this.request<{ message: Message; diagram: DiagramResponse | null }>(
      `/chat/${conversationId}/send`,
      {
        method: 'POST',
        body: JSON.stringify({ content }),
      }
    )
  }

  // Diagrams
  async getDiagrams(conversationId: string, level?: number) {
    const query = level !== undefined ? `?level=${level}` : ''
    return this.request<DiagramResponse[]>(`/diagrams/conversation/${conversationId}${query}`)
  }

  async getDiagram(id: string) {
    return this.request<DiagramResponse>(`/diagrams/${id}`)
  }

  async getBreadcrumb(diagramId: string) {
    return this.request<BreadcrumbItem[]>(`/diagrams/${diagramId}/breadcrumb`)
  }

  async expandNode(diagramId: string, nodeId: string, context?: string) {
    return this.request<DiagramResponse>(`/diagrams/${diagramId}/expand`, {
      method: 'POST',
      body: JSON.stringify({ node_id: nodeId, context }),
    })
  }

  async updateNodes(diagramId: string, nodes: DiagramNode[]) {
    return this.request<DiagramResponse>(`/diagrams/${diagramId}/nodes`, {
      method: 'PATCH',
      body: JSON.stringify(nodes),
    })
  }
}

// Types
export interface User {
  id: string
  email: string
  email_verified: boolean
  created_at: string
}

export interface Conversation {
  id: string
  user_id: string
  title: string | null
  created_at: string
  updated_at: string
}

export interface Message {
  id: string
  conversation_id: string
  role: 'user' | 'assistant' | 'system'
  content: string
  model_used: string | null
  tokens_used: number | null
  created_at: string
}

export interface DiagramNode {
  id: string
  type: string
  label: string
  description?: string
  expandable: boolean
  position?: { x: number; y: number }
}

export interface DiagramEdge {
  id: string
  source: string
  target: string
  label?: string
  type?: string
}

export interface DiagramJSON {
  type: string
  title: string
  nodes: DiagramNode[]
  edges: DiagramEdge[]
  metadata: {
    generated_by: string
    model: string
    generated_at: string
    edited_manually: boolean
  }
}

export interface DiagramResponse {
  id: string
  conversation_id: string
  parent_diagram_id: string | null
  hierarchy_level: number
  node_reference: string | null
  diagram_type: string
  diagram_json: DiagramJSON
  title: string | null
  created_at: string
}

export interface BreadcrumbItem {
  id: string
  label: string
  level: number
}

export const api = new ApiClient()
