import { useState } from 'react'
import { Check, Copy, ExternalLink, Rocket } from 'lucide-react'
import type { WebsiteRecord } from '../../lib/types'
import { Spinner } from '../ui/Spinner'

interface SitePreviewProps {
  website: WebsiteRecord | null
  /** True while a generation is running. */
  loading: boolean
}

/** Browser-window mockup that renders the deployed site in an iframe. */
export function SitePreview({ website, loading }: SitePreviewProps) {
  const [copied, setCopied] = useState(false)
  const deployUrl = website?.deployUrl

  const copyUrl = async () => {
    if (!deployUrl) return
    await navigator.clipboard.writeText(deployUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-xl border border-border bg-elevated shadow-soft">
      {/* fake browser chrome / address bar */}
      <div className="flex items-center gap-3 border-b border-border bg-bg px-3 py-2.5">
        <div className="flex gap-1.5">
          <span className="h-3 w-3 rounded-full bg-danger/60" />
          <span className="h-3 w-3 rounded-full bg-accent/40" />
          <span className="h-3 w-3 rounded-full bg-success/60" />
        </div>

        <div className="flex min-w-0 flex-1 items-center gap-2 rounded-md bg-surface px-2.5 py-1">
          <span className="truncate font-mono text-xs text-muted">
            {deployUrl ?? 'about:blank'}
          </span>
          {deployUrl && (
            <button
              type="button"
              onClick={copyUrl}
              title="Copy deploy URL"
              className="ml-auto text-muted transition-colors hover:text-fg"
            >
              {copied ? <Check size={13} className="text-success" /> : <Copy size={13} />}
            </button>
          )}
        </div>

        {deployUrl && (
          <a
            href={deployUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-md bg-accent px-2.5 py-1 text-xs font-medium text-accent-fg transition-opacity hover:opacity-90"
          >
            <ExternalLink size={13} />
            Open
          </a>
        )}
      </div>

      {/* viewport */}
      <div className="relative flex-1 bg-white">
        {loading ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-elevated">
            <Spinner size={28} />
            <p className="text-sm text-muted">Drafting your website…</p>
          </div>
        ) : website?.html ? (
          <iframe
            title={`Preview of ${website.name}`}
            srcDoc={website.html}
            className="h-full w-full border-0"
            sandbox="allow-scripts allow-same-origin"
          />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-elevated text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent-soft text-accent">
              <Rocket size={22} />
            </span>
            <p className="text-sm text-muted">
              Your generated site will appear here.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
