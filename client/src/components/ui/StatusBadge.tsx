import type { GenerationStatus } from '../../lib/types'

const STYLES: Record<GenerationStatus, { label: string; className: string }> = {
  draft: { label: 'Draft', className: 'bg-surface text-muted' },
  building: { label: 'Building', className: 'bg-accent-soft text-accent' },
  deployed: { label: 'Deployed', className: 'text-success bg-success/10' },
  failed: { label: 'Failed', className: 'text-danger bg-danger/10' },
}

export function StatusBadge({ status }: { status: GenerationStatus }) {
  const s = STYLES[status]
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${s.className}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {s.label}
    </span>
  )
}
