import { Check } from 'lucide-react'
import type { CreditPack } from '../../lib/types'
import { formatCredits, formatPrice } from '../../lib/format'
import { Button } from '../ui/Button'

interface CreditPackCardProps {
  pack: CreditPack
  featured?: boolean
  loading?: boolean
  onBuy: (packId: string) => void
}

/** A single pricing tier in the "Refill your balance" grid. */
export function CreditPackCard({ pack, featured, loading, onBuy }: CreditPackCardProps) {
  // Clean up the label e.g. "Starter — 100 credits" -> "Starter".
  const title = pack.label.split('—')[0].trim()
  const perks = [
    `${formatCredits(pack.credits)} generation credits`,
    `≈ ${Math.floor(pack.credits / 10)} websites`,
    'Live preview + deploy URL',
  ]

  return (
    <div
      className={`flex flex-col rounded-2xl border bg-elevated p-6 ${
        featured ? 'border-accent-border shadow-soft' : 'border-border'
      }`}
    >
      <div className="flex items-center justify-between">
        <h3 className="text-base font-semibold text-fg">{title}</h3>
        {featured && (
          <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-xs font-medium text-accent">
            Popular
          </span>
        )}
      </div>

      <div className="mt-4 flex items-baseline gap-1">
        <span className="font-mono text-3xl font-semibold text-fg">
          {formatCredits(pack.credits)}
        </span>
        <span className="text-sm text-muted">credits</span>
      </div>
      <p className="mt-1 text-sm text-muted">{formatPrice(pack.priceUsd)} one-time</p>

      <ul className="mt-5 mb-6 flex-1 space-y-2">
        {perks.map((perk) => (
          <li key={perk} className="flex items-center gap-2 text-sm text-muted">
            <Check size={15} className="shrink-0 text-success" />
            {perk}
          </li>
        ))}
      </ul>

      <Button
        variant={featured ? 'primary' : 'secondary'}
        loading={loading}
        onClick={() => onBuy(pack.id)}
        className="w-full"
      >
        {formatPrice(pack.priceUsd)} · Buy {title}
      </Button>
    </div>
  )
}
