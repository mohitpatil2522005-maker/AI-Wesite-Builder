import { Coins } from 'lucide-react'
import { formatCredits } from '../../lib/format'

/** The mono-styled credit counter shown in the header. */
export function CreditPill({ credits }: { credits: number }) {
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-3 py-1 font-mono text-sm text-accent"
      title={`${formatCredits(credits)} credits remaining`}
    >
      <Coins size={14} />
      {formatCredits(credits)}
    </span>
  )
}
