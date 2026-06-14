import { useState, type FormEvent } from 'react'
import { Sparkles } from 'lucide-react'
import { Button } from '../ui/Button'

interface PromptComposerProps {
  onGenerate: (prompt: string) => void
  loading: boolean
  /** Credits one generation costs — shown as a hint. */
  cost: number
  disabled?: boolean
}

const EXAMPLES = [
  'Food delivery website with a green theme',
  'Minimal portfolio for a photographer, dark mode',
  'Landing page for a SaaS analytics tool',
]

/** The command-palette style hero input that kicks off a generation. */
export function PromptComposer({ onGenerate, loading, cost, disabled }: PromptComposerProps) {
  const [prompt, setPrompt] = useState('')

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const trimmed = prompt.trim()
    if (!trimmed || loading) return
    onGenerate(trimmed)
  }

  return (
    <form onSubmit={submit} className="w-full">
      <div className="rounded-2xl border border-border bg-elevated p-2 shadow-soft transition-colors focus-within:border-accent-border">
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={(e) => {
            // Cmd/Ctrl + Enter submits.
            if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') submit(e)
          }}
          rows={3}
          maxLength={500}
          disabled={disabled || loading}
          placeholder="Describe the website you want to build…"
          className="w-full resize-none bg-transparent px-3 py-2 text-base text-fg placeholder:text-muted focus:outline-none disabled:opacity-60"
        />
        <div className="flex items-center justify-between gap-3 px-2 pb-1">
          <span className="font-mono text-xs text-muted">
            {prompt.length}/500 · costs {cost} credits
          </span>
          <Button
            type="submit"
            loading={loading}
            disabled={disabled || !prompt.trim()}
            icon={<Sparkles size={16} />}
          >
            {loading ? 'Generating…' : 'Generate'}
          </Button>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {EXAMPLES.map((ex) => (
          <button
            key={ex}
            type="button"
            onClick={() => setPrompt(ex)}
            disabled={loading}
            className="rounded-full border border-border bg-surface px-3 py-1 text-xs text-muted transition-colors hover:border-accent-border hover:text-fg disabled:opacity-50"
          >
            {ex}
          </button>
        ))}
      </div>
    </form>
  )
}
