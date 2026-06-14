import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import type { WebsiteRecord } from '../../lib/types'
import { formatDate } from '../../lib/format'
import { StatusBadge } from '../ui/StatusBadge'

/** Compact card for the dashboard history list. */
export function WebsiteCard({ website }: { website: WebsiteRecord }) {
  const color = website.spec?.primaryColor || 'var(--accent)'
  return (
    <Link
      to={`/site/${website.id}`}
      className="group flex items-center gap-3 rounded-xl border border-border bg-elevated p-3 transition-colors hover:border-accent-border"
    >
      <span
        className="h-10 w-10 shrink-0 rounded-lg"
        style={{ background: color }}
        aria-hidden
      />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <h3 className="truncate text-sm font-semibold text-fg">{website.name}</h3>
          <StatusBadge status={website.status} />
        </div>
        <p className="truncate text-xs text-muted">{website.prompt}</p>
      </div>
      <div className="flex flex-col items-end gap-1">
        <span className="font-mono text-[11px] text-muted">{formatDate(website.createdAt)}</span>
        <ArrowUpRight
          size={16}
          className="text-muted transition-colors group-hover:text-accent"
        />
      </div>
    </Link>
  )
}
