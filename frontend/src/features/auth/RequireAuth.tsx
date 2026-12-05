import { Navigate, Outlet, useLocation } from 'react-router-dom'

import { ZenithLogo } from '../../components/brand/ZenithLogo'
import { useCurrentUser } from './useAuth'

export const RequireAuth = () => {
  const { data: user, isLoading } = useCurrentUser()
  const location = useLocation()

  if (isLoading) {
    return (
      <div
        aria-busy="true"
        aria-label="Loading clinical workspace"
        className="min-h-[100dvh] bg-[var(--color-canvas)]"
      >
        <div className="border-b border-[var(--color-border)] bg-[var(--color-surface)]">
          <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
            <div className="flex items-center gap-2.5">
              <ZenithLogo className="h-6 w-6 shrink-0" />
              <span className="text-[1.0625rem] font-semibold tracking-[-0.015em] text-[var(--color-ink)]">
                Zenith
              </span>
            </div>
            <div className="h-7 w-32 animate-pulse rounded-[var(--radius-sm)] bg-[var(--color-surface-subtle)]" />
          </div>
        </div>
        <div className="mx-auto max-w-6xl space-y-4 px-4 py-8 sm:px-6">
          <div className="h-7 w-48 animate-pulse rounded-[var(--radius-sm)] bg-[var(--color-surface-subtle)]" />
          <div className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-6">
            <div className="space-y-3">
              <div className="h-9 w-full animate-pulse rounded-[var(--radius-sm)] bg-[var(--color-surface-subtle)]" />
              <div className="h-9 w-full animate-pulse rounded-[var(--radius-sm)] bg-[var(--color-surface-subtle)]" />
              <div className="h-9 w-3/4 animate-pulse rounded-[var(--radius-sm)] bg-[var(--color-surface-subtle)]" />
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  return <Outlet />
}
