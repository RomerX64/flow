import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Sparkles, GitBranch, MousePointer, Zap, Shield, Globe } from 'lucide-react'
import { useAuthStore } from '@/stores/authStore'
import { useThemeStore } from '@/stores/themeStore'
import { Moon, Sun } from 'lucide-react'

export default function Landing() {
  const navigate = useNavigate()
  const { isAuthenticated } = useAuthStore()
  const { theme, toggleTheme } = useThemeStore()

  const features = [
    {
      icon: Sparkles,
      title: 'IA Conversacional',
      description: 'Describe tu arquitectura en lenguaje natural. La IA genera diagramas profesionales automáticamente.',
    },
    {
      icon: GitBranch,
      title: 'Jerarquía Infinita',
      description: 'Haz drill-down en cualquier componente para explorar su arquitectura interna con detalle ilimitado.',
    },
    {
      icon: MousePointer,
      title: 'Edición Visual',
      description: 'Arrastra y suelta nodos, personaliza estilos y exporta en múltiples formatos.',
    },
    {
      icon: Zap,
      title: 'Generación Rápida',
      description: 'Obtén diagramas en segundos, no en horas. Itera rápidamente sobre tu arquitectura.',
    },
    {
      icon: Shield,
      title: 'Privado y Seguro',
      description: 'Tus diagramas son privados por defecto. Compártelos solo cuando quieras.',
    },
    {
      icon: Globe,
      title: 'Multilenguaje',
      description: 'Comunícate en cualquier idioma. La IA detecta y responde en tu idioma preferido.',
    },
  ]

  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary-500 to-primary-600">
              <span className="text-lg font-bold text-white">F</span>
            </div>
            <span className="text-xl font-bold text-foreground">Flow</span>
          </Link>
          <div className="flex items-center gap-3">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg hover:bg-accent transition-colors"
            >
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            {isAuthenticated ? (
              <button
                onClick={() => navigate('/dashboard')}
                className="rounded-lg bg-primary-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-600"
              >
                Dashboard
              </button>
            ) : (
              <>
                <Link
                  to="/login"
                  className="hidden sm:inline-flex rounded-lg px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
                >
                  Iniciar Sesión
                </Link>
                <Link
                  to="/register"
                  className="rounded-lg bg-primary-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-600"
                >
                  Comenzar Gratis
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden pt-32 pb-20 md:pt-40 md:pb-32">
        <div className="absolute inset-0 bg-gradient-to-b from-primary-500/5 to-transparent" />
        <div className="absolute -top-40 -right-40 h-80 w-80 rounded-full bg-primary-500/20 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 h-80 w-80 rounded-full bg-primary-600/20 blur-3xl" />
        
        <div className="relative mx-auto max-w-4xl px-4 text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-primary-500/10 px-4 py-1.5 text-sm font-medium text-primary-600 dark:text-primary-400">
            <Sparkles size={14} />
            Beta Gratuita por 3 Meses
          </div>
          
          <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl md:text-6xl">
            Transforma ideas en{' '}
            <span className="bg-gradient-to-r from-primary-500 to-primary-600 bg-clip-text text-transparent">
              diagramas profesionales
            </span>
          </h1>
          
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground md:text-xl">
            Describe tu arquitectura en lenguaje natural y obtén diagramas interactivos con 
            jerarquía infinita. Potenciado por IA de vanguardia.
          </p>

          <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
            <Link
              to="/register"
              className="group flex w-full items-center justify-center gap-2 rounded-xl bg-primary-500 px-8 py-3.5 text-base font-semibold text-white transition-all hover:bg-primary-600 hover:shadow-lg hover:shadow-primary-500/25 sm:w-auto"
            >
              Empezar Gratis
              <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
            </Link>
            <a
              href="#features"
              className="w-full rounded-xl border border-border bg-card px-8 py-3.5 text-base font-semibold text-foreground transition-colors hover:bg-accent sm:w-auto"
            >
              Ver Características
            </a>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 md:py-32">
        <div className="mx-auto max-w-6xl px-4">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-foreground md:text-4xl">
              Todo lo que necesitas para documentar tu arquitectura
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
              Herramientas potenciadas por IA para crear, editar y compartir diagramas profesionales
            </p>
          </div>

          <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="group rounded-2xl border border-border bg-card p-6 transition-all hover:border-primary-500/50 hover:shadow-lg md:p-8"
              >
                <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-primary-500/10 text-primary-500 transition-transform group-hover:scale-110">
                  <feature.icon size={24} />
                </div>
                <h3 className="mb-2 text-lg font-semibold text-foreground">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 md:py-32">
        <div className="mx-auto max-w-4xl px-4 text-center">
          <div className="rounded-3xl bg-gradient-to-br from-primary-500/10 to-primary-600/10 p-8 md:p-16">
            <h2 className="text-3xl font-bold text-foreground md:text-4xl">
              ¿Listo para transformar tu documentación?
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
              Únete a la beta gratuita y comienza a crear diagramas profesionales en minutos.
            </p>
            <Link
              to="/register"
              className="mt-8 inline-flex items-center gap-2 rounded-xl bg-primary-500 px-8 py-3.5 font-semibold text-white transition-all hover:bg-primary-600 hover:shadow-lg hover:shadow-primary-500/25"
            >
              Comenzar Ahora
              <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8">
        <div className="mx-auto max-w-6xl px-4">
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-primary-500 to-primary-600">
                <span className="text-sm font-bold text-white">F</span>
              </div>
              <span className="font-semibold text-foreground">Flow</span>
            </div>
            <p className="text-sm text-muted-foreground">
              © 2026 Assetia. AGPL-3.0 License.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
