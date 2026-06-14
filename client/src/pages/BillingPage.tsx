import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Coins, ShoppingCart } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { billingApi } from '../lib/api'
import type { CreditPack } from '../lib/types'
import { AppLayout } from '../components/layout/AppLayout'
import { CreditPackCard } from '../components/billing/CreditPackCard'
import { Spinner } from '../components/ui/Spinner'

export function BillingPage() {
  const { user, setUser } = useAuth()
  const [packs, setPacks] = useState<CreditPack[]>([])
  const [loadingPack, setLoadingPack] = useState<string | null>(null)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    billingApi
      .packs()
      .then(setPacks)
      .catch(() => setPacks([]))
      .finally(() => setLoaded(true))
  }, [])

  const handleBuy = async (packId: string) => {
    if (!user) return
    setLoadingPack(packId)
    try {
      const result = await billingApi.checkout(packId)
      if (result.mock && result.credits) {
        setUser({ ...user, credits: user.credits + result.credits })
      }
      if (result.url && !result.mock) {
        window.location.href = result.url
      }
    } catch {
      // handled by UI — keep it simple for now
    } finally {
      setLoadingPack(null)
    }
  }

  return (
    <AppLayout>
      <div className="mx-auto max-w-3xl">
        <div className="mb-8 flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft text-accent">
            <Coins size={22} />
          </span>
          <div>
            <h1 className="font-heading text-2xl font-semibold text-fg">Buy credits</h1>
            <p className="text-sm text-muted">Top up to keep building amazing websites.</p>
          </div>
        </div>

        {user && (
          <div className="mb-6 flex items-center gap-2 rounded-lg border border-border bg-elevated px-4 py-3 text-sm text-fg">
            <ShoppingCart size={16} className="text-muted" />
            Current balance:{' '}
            <span className="font-mono font-semibold text-accent">{user.credits.toLocaleString()}</span> credits
          </div>
        )}

        {!loaded ? (
          <div className="flex justify-center py-16">
            <Spinner size={28} />
          </div>
        ) : packs.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border bg-elevated px-4 py-10 text-center text-sm text-muted">
            No credit packs available right now. Try again later.
          </p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-3">
            {packs.map((pack) => (
              <CreditPackCard
                key={pack.id}
                pack={pack}
                loading={loadingPack === pack.id}
                onBuy={handleBuy}
              />
            ))}
          </div>
        )}

        <p className="mt-8 text-center text-xs text-muted">
          Credits never expire. Need more?{' '}
          <Link to="/" className="text-accent hover:underline">
            Start generating
          </Link>
        </p>
      </div>
    </AppLayout>
  )
}
