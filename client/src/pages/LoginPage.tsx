import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Sparkles } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { apiErrorMessage, authApi, TOKEN_KEY } from '../lib/api'
import { Button } from '../components/ui/Button'
import { Spinner } from '../components/ui/Spinner'

/** Google "G" mark (multicolor) — kept inline to avoid an extra asset. */
function GoogleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 48 48" aria-hidden>
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.9 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.5 6.1 29.5 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.3-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 16 19 12 24 12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.5 6.1 29.5 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35 26.7 36 24 36c-5.3 0-9.7-3.1-11.3-7.6l-6.5 5C9.6 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.1-4.1 5.6l6.2 5.2C40.9 36.3 44 30.7 44 24c0-1.3-.1-2.3-.4-3.5z" />
    </svg>
  )
}

export function LoginPage() {
  const { user, config, login } = useAuth()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()

  const [email, setEmail] = useState('')
  const [name, setName] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [exchanging, setExchanging] = useState(false)

  // Already logged in? Go home.
  useEffect(() => {
    if (user) navigate('/', { replace: true })
  }, [user, navigate])

  // Handle the Google OAuth redirect: /login?token=... or ?error=oauth.
  useEffect(() => {
    const token = params.get('token')
    const oauthError = params.get('error')
    if (oauthError) {
      setOauthError(true)
      setParams({}, { replace: true })
      return
    }
    if (token) {
      setExchanging(true)
      localStorage.setItem(TOKEN_KEY, token)
      authApi
        .me()
        .then((me) => {
          login(token, me)
          navigate('/', { replace: true })
        })
        .catch(() => {
          localStorage.removeItem(TOKEN_KEY)
          setExchanging(false)
          setParams({}, { replace: true })
        })
    }
  }, [params, setParams, login, navigate])

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!email.trim()) return
    setSubmitting(true)
    setError(null)
    try {
      const { token, user: u } = await authApi.demoLogin(email.trim(), name.trim())
      login(token, u)
      navigate('/', { replace: true })
    } catch (err) {
      setError(apiErrorMessage(err, 'Login failed'))
    } finally {
      setSubmitting(false)
    }
  }

  if (exchanging) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spinner size={32} />
      </div>
    )
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-bg px-4">
      {/* subtle grid backdrop */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.4]"
        style={{
          backgroundImage:
            'linear-gradient(var(--border) 1px, transparent 1px), linear-gradient(90deg, var(--border) 1px, transparent 1px)',
          backgroundSize: '44px 44px',
          maskImage: 'radial-gradient(ellipse at center, black, transparent 75%)',
        }}
        aria-hidden
      />

      <div className="relative w-full max-w-md rounded-2xl border border-border bg-elevated p-8 shadow-soft">
        <div className="mb-6 flex flex-col items-center text-center">
          <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-accent text-accent-fg">
            <Sparkles size={24} />
          </span>
          <h1 className="font-heading text-2xl font-semibold text-fg">
            Sign in to start building
          </h1>
          <p className="mt-1 text-sm text-muted">
            Generate fully animated websites from a single prompt.
          </p>
        </div>

        {error && (
          <div className="mb-4 rounded-lg bg-danger/10 px-3 py-2 text-sm text-danger">
            {error}
          </div>
        )}

        {config?.googleEnabled && (
          <>
            <a
              href={authApi.googleLoginUrl()}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-border bg-surface text-sm font-medium text-fg transition-colors hover:border-accent-border"
            >
              <GoogleIcon />
              Continue with Google
            </a>
            <div className="my-5 flex items-center gap-3 text-xs text-muted">
              <span className="h-px flex-1 bg-border" />
              or use a demo account
              <span className="h-px flex-1 bg-border" />
            </div>
          </>
        )}

        <form onSubmit={submit} className="space-y-3">
          <div>
            <label htmlFor="email" className="mb-1 block text-sm text-muted">
              Email
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="h-11 w-full rounded-lg border border-border bg-bg px-3 text-sm text-fg placeholder:text-muted focus:border-accent-border focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="name" className="mb-1 block text-sm text-muted">
              Your name (optional)
            </label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ada Lovelace"
              className="h-11 w-full rounded-lg border border-border bg-bg px-3 text-sm text-fg placeholder:text-muted focus:border-accent-border focus:outline-none"
            />
          </div>
          <Button type="submit" loading={submitting} className="w-full">
            Continue
          </Button>
        </form>

        <p className="mt-4 text-center text-xs text-muted">
          New accounts get free credits to try the builder.
        </p>
      </div>
    </div>
  )
}
