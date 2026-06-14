import { Brain, Eye, Terminal } from 'lucide-react'
import type { AgentStep } from '../../lib/types'

const META = {
  thought: { icon: Brain, label: 'Thought', color: 'text-accent' },
  action: { icon: Terminal, label: 'Action', color: 'text-fg' },
  observation: { icon: Eye, label: 'Observation', color: 'text-muted' },
} as const

function TraceRow({ step }: { step: AgentStep }) {
  const meta = META[step.type]
  const Icon = meta.icon
  return (
    <li className="relative pl-8">
      {/* timeline node */}
      <span className="absolute left-1.5 top-1 flex h-5 w-5 items-center justify-center rounded-full border border-border bg-bg">
        <Icon size={11} className={meta.color} />
      </span>

      <div className="pb-5">
        <div className="mb-1 flex items-center gap-2">
          <span className={`text-xs font-semibold uppercase tracking-wide ${meta.color}`}>
            {meta.label}
          </span>
          {step.tool && (
            <span className="rounded bg-surface px-1.5 py-0.5 font-mono text-[11px] text-muted">
              {step.tool}
            </span>
          )}
        </div>
        {step.type === 'action' ? (
          <code className="block rounded-md bg-surface px-2.5 py-1.5 font-mono text-[13px] text-fg">
            {step.content}
          </code>
        ) : (
          <p
            className={`text-sm leading-relaxed text-muted ${
              step.type === 'thought' ? 'italic' : ''
            }`}
          >
            {step.content}
          </p>
        )}
      </div>
    </li>
  )
}

interface AgentTraceProps {
  steps: AgentStep[]
  /** Show a pulsing "working" indicator at the end of the timeline. */
  active?: boolean
}

/** Vertical ReAct timeline: thought → action → observation. */
export function AgentTrace({ steps, active = false }: AgentTraceProps) {
  return (
    <ol className="relative">
      {/* the connecting line */}
      {steps.length > 0 && (
        <span className="absolute bottom-2 left-[15px] top-2 w-px bg-border" aria-hidden />
      )}
      {steps.map((step, i) => (
        <TraceRow key={i} step={step} />
      ))}

      {active && (
        <li className="relative flex items-center gap-3 pl-8">
          <span className="absolute left-1.5 top-0.5 h-5 w-5 rounded-full bg-accent animate-pulse-dot" />
          <span className="text-sm text-muted">Working…</span>
        </li>
      )}
    </ol>
  )
}
