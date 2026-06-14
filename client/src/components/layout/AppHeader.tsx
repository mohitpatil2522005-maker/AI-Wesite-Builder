import { Link, useNavigate } from 'react-router-dom'
import { LogOut, Sparkles } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { initialsOf } from '../../lib/format'
import { Button } from '../ui/Button'
import { CreditPill } from './CreditPill'

/** Sticky top bar: brand on the left, account + credits on the right. */
export function AppHeader() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-bg/80 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-[1240px] items-center justify-between px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-accent-fg">
            <Sparkles size={18} />
          </span>
          <span className="font-heading text-lg font-semibold tracking-tight text-fg">
            AI Website Builder
          </span>
        </Link>

        {user && (
          <div className="flex items-center gap-2 sm:gap-3">
            <CreditPill credits={user.credits} />
            <Button variant="secondary" size="sm" onClick={() => navigate('/billing')}>
              Buy Credits
            </Button>

            <div className="flex items-center gap-2 pl-1">
              {user.avatar ? (
                <img
                  src={user.avatar}
                  alt={user.name}
                  className="h-8 w-8 rounded-full object-cover"
                />
              ) : (
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-surface text-xs font-semibold text-fg">
                  {initialsOf(user.name)}
                </span>
              )}
              <button
                type="button"
                onClick={logout}
                title="Log out"
                aria-label="Log out"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-muted transition-colors hover:bg-surface hover:text-fg"
              >
                <LogOut size={16} />
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  )
}
