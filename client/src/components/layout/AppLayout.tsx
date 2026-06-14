import type { ReactNode } from 'react'
import { AppHeader } from './AppHeader'

/** Shared shell for authenticated pages: sticky header + centered content. */
export function AppLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-bg">
      <AppHeader />
      <main className="mx-auto w-full max-w-[1240px] flex-1 px-4 py-6 sm:px-6">
        {children}
      </main>
    </div>
  )
}
