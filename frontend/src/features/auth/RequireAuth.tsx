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
        className="flex min-h-[100dvh] flex-col bg-[var(--color-canvas)] lg:flex-row"
      >
        <aside className="hidden lg:flex lg:w-[236px] lg:shrink-0 lg:flex-col lg:bg-[var(--color-rail)] lg:p-4">
          <div className="flex items-center gap-2.5 px-2.5 py-2">
            <ZenithLogo className="h-7 w-7 shrink-0" />
            <span className="text-[1.1875rem] font-semibold tracking-[-0.02em] text-white">
              Zenith
            </span>
          </div>
          <div className="mt-7 space-y-2 px-2">
            <div className="h-9 w-full animate-pulse rounded-[var(--radius-md)] bg-white/10" />
            <div className="h-9 w-4/5 animate-pulse rounded-[var(--radius-md)] bg-white/5" />
          </div>
        </aside>
        <div className="flex-1 px-6 py-8 lg:px-10">
          <div className="mx-auto max-w-6xl space-y-5">
            <div className="h-8 w-44 animate-pulse rounded-[var(--radius-sm)] bg-[var(--color-surface-subtle)]" />
            <div className="grid gap-6 xl:grid-cols-12">
              <div className="h-64 animate-pulse rounded-[var(--radius-lg)] bg-[var(--color-surface)] xl:col-span-7" />
              <div className="h-64 animate-pulse rounded-[var(--radius-lg)] bg-[var(--color-surface)] xl:col-span-5" />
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
