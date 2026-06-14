import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AlertTriangle, History } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import {
  apiErrorMessage,
  InsufficientCreditsError,
  websiteApi,
} from '../lib/api'
import type { WebsiteRecord } from '../lib/types'
import { AppLayout } from '../components/layout/AppLayout'
import { PromptComposer } from '../components/builder/PromptComposer'
import { AgentTrace } from '../components/builder/AgentTrace'
import { SitePreview } from '../components/builder/SitePreview'
import { WebsiteCard } from '../components/builder/WebsiteCard'
import { Spinner } from '../components/ui/Spinner'

export function DashboardPage() {
  const { user, config, setUser } = useAuth()
  const [history, setHistory] = useState<WebsiteRecord[]>([])
  const [historyLoading, setHistoryLoading] = useState(true)
  const [current, setCurrent] = useState<WebsiteRecord | null>(null)
  const [generating, setGenerating] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [creditsShort, setCreditsShort] = useState(false)

  const cost = config?.generationCost ?? 10

  useEffect(() => {
    websiteApi
      .list()
      .then(setHistory)
      .catch(() => setHistory([]))
      .finally(() => setHistoryLoading(false))
  }, [])

  const handleGenerate = async (prompt: string) => {
    setGenerating(true)
    setError(null)
    setCreditsShort(false)
    setCurrent(null)
    try {
      const { website, remainingCredits } = await websiteApi.generate(prompt)
      setCurrent(website)
      setHistory((prev) => [website, ...prev])
      if (user) setUser({ ...user, credits: remainingCredits })
    } catch (err) {
      if (err instanceof InsufficientCreditsError) {
        setCreditsShort(true)
        setError(`Not enough credits — you need ${err.needed} but have ${err.available}.`)
      } else {
        setError(apiErrorMessage(err, 'Generation failed. Please try again.'))
      }
    } finally {
      setGenerating(false)
    }
  }

  return (
    <AppLayout>
      {/* AI / mock-mode hint */}
      {config && !config.aiEnabled && (
        <div className="mb-4 flex items-center gap-2 rounded-lg border border-border bg-surface px-3 py-2 text-sm text-muted">
          <AlertTriangle size={15} className="text-accent" />
          Running in template mode — set <code className="font-mono">GEMINI_API_KEY</code> on the
          server for AI-authored sites.
        </div>
      )}

      {/* Hero prompt */}
      <section className="mb-6">
        <h1 className="mb-1 font-heading text-2xl font-semibold text-fg sm:text-3xl">
          What do you want to build?
        </h1>
        <p className="mb-4 text-sm text-muted">
          Describe a website in plain English and the agent will design, build, and deploy it.
        </p>
        <PromptComposer
          onGenerate={handleGenerate}
          loading={generating}
          cost={cost}
          disabled={(user?.credits ?? 0) < cost && !generating}
        />

        {error && (
          <div className="mt-3 flex items-center justify-between gap-3 rounded-lg bg-danger/10 px-3 py-2 text-sm text-danger">
            <span>{error}</span>
            {creditsShort && (
              <Link
                to="/billing"
                className="shrink-0 font-medium underline underline-offset-2"
              >
                Buy credits
              </Link>
            )}
          </div>
        )}
      </section>

      {/* Split workspace — shown once a generation starts */}
      {(generating || current) && (
        <section className="mb-10 grid gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <div className="rounded-xl border border-border bg-elevated p-4">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-fg">Reasoning trace</h2>
              {current && (
                <Link
                  to={`/site/${current.id}`}
                  className="text-xs text-accent hover:underline"
                >
                  View details
                </Link>
              )}
            </div>
            <div className="scrollbar-thin max-h-[460px] overflow-y-auto pr-1">
              {current ? (
                <AgentTrace steps={current.steps} />
              ) : (
                <AgentTrace steps={[]} active={generating} />
              )}
            </div>
          </div>

          <div className="h-[520px]">
            <SitePreview website={current} loading={generating} />
          </div>
        </section>
      )}

      {/* History */}
      <section>
        <div className="mb-3 flex items-center gap-2">
          <History size={16} className="text-muted" />
          <h2 className="text-sm font-semibold text-fg">Your websites</h2>
        </div>

        {historyLoading ? (
          <div className="flex justify-center py-10">
            <Spinner />
          </div>
        ) : history.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border bg-elevated px-4 py-10 text-center text-sm text-muted">
            No websites yet — generate your first one above.
          </p>
        ) : (
          <div className="grid gap-2 sm:grid-cols-2">
            {history.map((w) => (
              <WebsiteCard key={w.id} website={w} />
            ))}
          </div>
        )}
      </section>
    </AppLayout>
  )
}
