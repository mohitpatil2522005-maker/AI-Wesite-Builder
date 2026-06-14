interface SpinnerProps {
  size?: number
  className?: string
}

/** Minimal spinner used for full-pane loading states. */
export function Spinner({ size = 24, className = '' }: SpinnerProps) {
  return (
    <span
      role="status"
      aria-label="Loading"
      className={`inline-block animate-spin rounded-full border-2 border-accent border-t-transparent ${className}`}
      style={{ width: size, height: size }}
    />
  )
}
