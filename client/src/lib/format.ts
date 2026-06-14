/** Small display formatters. Components receive raw values and format here. */

export function formatCredits(n: number): string {
  return n.toLocaleString()
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export function formatPrice(usd: number): string {
  return `$${usd}`
}

export function initialsOf(name: string): string {
  return name
    .split(' ')
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase()
}
