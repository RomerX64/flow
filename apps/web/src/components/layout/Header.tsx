import { Moon, Sun, User } from 'lucide-react'
import { useThemeStore } from '@/stores/themeStore'
import { useAuthStore } from '@/stores/authStore'

export default function Header() {
  const { theme, toggleTheme } = useThemeStore()
  const { user } = useAuthStore()

  return (
    <header className="flex h-14 items-center justify-between border-b border-border bg-card px-4">
      <div className="flex items-center gap-2">
        <h1 className="text-lg font-semibold text-foreground">Flow</h1>
      </div>
      
      <div className="flex items-center gap-3">
        <button
          onClick={toggleTheme}
          className="rounded-lg p-2 text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
        </button>
        
        {user && (
          <div className="flex items-center gap-2 rounded-lg bg-accent px-3 py-1.5">
            <User size={16} className="text-muted-foreground" />
            <span className="text-sm text-foreground">{user.email}</span>
          </div>
        )}
      </div>
    </header>
  )
}
