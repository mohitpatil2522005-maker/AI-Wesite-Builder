import type { WebsiteSpec } from '../../lib/types'

function Chips({ items }: { items: string[] }) {
  if (!items.length) return <span className="text-sm text-muted">—</span>
  return (
    <div className="flex flex-wrap gap-1.5">
      {items.map((item) => (
        <span
          key={item}
          className="rounded-md bg-surface px-2 py-0.5 text-xs text-fg"
        >
          {item}
        </span>
      ))}
    </div>
  )
}

/** Structured metadata the agent extracted from the prompt. */
export function SpecCard({ spec }: { spec: WebsiteSpec }) {
  return (
    <div className="rounded-xl border border-border bg-elevated p-4">
      <div className="mb-3 flex items-center gap-2">
        <span
          className="h-4 w-4 rounded-full border border-border"
          style={{ background: spec.primaryColor }}
          aria-hidden
        />
        <h3 className="text-sm font-semibold text-fg">{spec.name}</h3>
        <span className="font-mono text-xs text-muted">{spec.theme}</span>
      </div>

      <p className="mb-4 text-sm leading-relaxed text-muted">{spec.summary}</p>

      <dl className="space-y-3">
        <div>
          <dt className="mb-1 text-xs font-medium uppercase tracking-wide text-muted">Sections</dt>
          <dd>
            <Chips items={spec.sections} />
          </dd>
        </div>
        <div>
          <dt className="mb-1 text-xs font-medium uppercase tracking-wide text-muted">Features</dt>
          <dd>
            <Chips items={spec.features} />
          </dd>
        </div>
      </dl>
    </div>
  )
}
