import { ShieldCheck, SignOut, Users } from '@phosphor-icons/react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'

import type { PractitionerRole } from '../../features/auth/types'
import { useCurrentUser, useLogout } from '../../features/auth/useAuth'
import { ZenithLogo } from '../brand/ZenithLogo'

const ROLE_LABELS: Record<PractitionerRole, string> = {
  PHYSICIAN: 'Physician',
  NURSE: 'Nurse',
  ADMIN: 'Admin',
}

const ROLE_PILL_STYLES: Record<PractitionerRole, string> = {
  PHYSICIAN: 'bg-[#0891B2]/20 text-[#67E8F9] border-[#0891B2]/40',
  NURSE: 'bg-[#F97316]/20 text-[#FDBA74] border-[#F97316]/40',
  ADMIN: 'bg-white/10 text-[#CBD5E1] border-white/15',
}

export const AppShell = () => {
  const { data: user } = useCurrentUser()
  const logout = useLogout()
  const navigate = useNavigate()

  const handleSignOut = () => {
    logout.mutate(undefined, {
      onSuccess: () => {
        navigate('/login', { replace: true })
      },
    })
  }

  return (
    <div className="flex min-h-[100dvh] flex-col bg-[var(--color-canvas)] text-[var(--color-ink)] lg:flex-row">
      {/* Desktop Persistent Deep Clinical Navy Left Rail */}
      <aside className="hidden lg:sticky lg:top-0 lg:flex lg:h-[100dvh] lg:w-[236px] lg:shrink-0 lg:flex-col lg:justify-between lg:border-r lg:border-[var(--color-rail-border)] lg:bg-[var(--color-rail)] lg:text-[var(--color-rail-ink)]">
        <div className="flex flex-col p-4">
          {/* Naked Zenith Brand Lockup */}
          <NavLink
            to="/patients"
            className="flex items-center gap-2.5 rounded-[var(--radius-md)] px-2.5 py-2 text-white no-underline"
          >
            <ZenithLogo className="h-7 w-7 shrink-0" title="Zenith" />
            <span className="text-[1.1875rem] font-semibold tracking-[-0.02em]">Zenith</span>
          </NavLink>

          {/* Primary Clinical Navigation */}
          <nav aria-label="Clinical workspace" className="mt-7 space-y-1">
            <NavLink
              to="/patients"
              className={({ isActive }) =>
                `flex h-10 items-center justify-between rounded-[var(--radius-md)] px-3 text-sm font-medium no-underline transition-colors duration-[var(--duration-fast)] ${
                  isActive
                    ? 'bg-[#0891B2]/20 text-[#2DD4BF]'
                    : 'text-[var(--color-rail-muted)] hover:bg-[var(--color-rail-hover)] hover:text-white'
                }`
              }
            >
              <span className="flex items-center gap-2.5">
                <Users size={18} weight="regular" className="shrink-0" />
                <span>Patients</span>
              </span>
              <span
                title="1 active allergy hold"
                className="animate-safety-pulse inline-flex h-2 w-2 rounded-full bg-[var(--color-coral)]"
              />
            </NavLink>

            <NavLink
              to="/console"
              className={({ isActive }) =>
                `flex h-10 items-center gap-2.5 rounded-[var(--radius-md)] px-3 text-sm font-medium no-underline transition-colors duration-[var(--duration-fast)] ${
                  isActive
                    ? 'bg-[#0891B2]/20 text-[#2DD4BF]'
                    : 'text-[var(--color-rail-muted)] hover:bg-[var(--color-rail-hover)] hover:text-white'
                }`
              }
            >
              <ShieldCheck size={18} weight="regular" className="shrink-0" />
              <span>Audit Log</span>
            </NavLink>
          </nav>
        </div>

        {/* Bottom Clinician Identity & Isolated Sign-Out */}
        {user && (
          <div className="border-t border-[var(--color-rail-border)] p-4">
            <div className="px-2">
              <div className="truncate text-sm font-medium text-white">{user.full_name}</div>
              <div className="mt-1.5 flex items-center gap-2">
                <span
                  className={`inline-flex items-center rounded-[var(--radius-sm)] border px-2 py-0.5 text-[0.6875rem] font-medium ${ROLE_PILL_STYLES[user.practitioner_role]}`}
                >
                  {ROLE_LABELS[user.practitioner_role]}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleSignOut}
              disabled={logout.isPending}
              className="mt-4 inline-flex h-9 w-full cursor-pointer items-center justify-center gap-2 rounded-[var(--radius-md)] border border-[var(--color-rail-border)] bg-transparent px-3 text-xs font-medium text-[var(--color-rail-muted)] transition-colors duration-[var(--duration-fast)] hover:border-red-400/50 hover:bg-red-500/10 hover:text-red-200 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <SignOut size={15} weight="regular" className="shrink-0" />
              <span>{logout.isPending ? 'Signing out…' : 'Sign out'}</span>
            </button>
          </div>
        )}
      </aside>

      {/* Mobile & Tablet Top Navigation Bar (<1024px) */}
      <header className="sticky top-0 z-30 border-b border-[var(--color-rail-border)] bg-[var(--color-rail)] text-white lg:hidden">
        <div className="flex h-14 items-center justify-between gap-2 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <NavLink
              to="/patients"
              className="flex shrink-0 items-center gap-2 text-white no-underline"
            >
              <ZenithLogo className="h-6 w-6 shrink-0" title="Zenith" />
              <span className="hidden text-base font-semibold tracking-[-0.02em] sm:inline">
                Zenith
              </span>
            </NavLink>

            <span aria-hidden="true" className="h-4 w-px bg-[var(--color-rail-border)]" />

            <nav aria-label="Clinical workspace" className="flex items-center gap-1">
              <NavLink
                to="/patients"
                className={({ isActive }) =>
                  `inline-flex h-8 items-center gap-1.5 rounded-[var(--radius-sm)] px-2.5 text-xs font-medium whitespace-nowrap no-underline transition-colors ${
                    isActive
                      ? 'bg-[#0891B2]/25 text-[#2DD4BF]'
                      : 'text-[var(--color-rail-muted)] hover:bg-[var(--color-rail-hover)] hover:text-white'
                  }`
                }
              >
                <span>Patients</span>
                <span className="animate-safety-pulse h-1.5 w-1.5 rounded-full bg-[var(--color-coral)]" />
              </NavLink>

              <NavLink
                to="/console"
                className={({ isActive }) =>
                  `inline-flex h-8 items-center rounded-[var(--radius-sm)] px-2.5 text-xs font-medium whitespace-nowrap no-underline transition-colors ${
                    isActive
                      ? 'bg-[#0891B2]/25 text-[#2DD4BF]'
                      : 'text-[var(--color-rail-muted)] hover:bg-[var(--color-rail-hover)] hover:text-white'
                  }`
                }
              >
                Audit Log
              </NavLink>
            </nav>
          </div>

          {user && (
            <div className="flex shrink-0 items-center gap-2.5">
              <span
                className={`inline-flex items-center rounded-[var(--radius-sm)] border px-2 py-0.5 text-[0.6875rem] font-medium whitespace-nowrap ${ROLE_PILL_STYLES[user.practitioner_role]}`}
              >
                {ROLE_LABELS[user.practitioner_role]}
              </span>
              <button
                type="button"
                onClick={handleSignOut}
                disabled={logout.isPending}
                className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--color-rail-border)] px-2.5 text-xs font-medium whitespace-nowrap text-[var(--color-rail-muted)] transition-colors hover:border-red-400/50 hover:bg-red-500/10 hover:text-red-200 disabled:opacity-60"
              >
                <SignOut size={14} weight="regular" className="shrink-0" />
                <span>{logout.isPending ? 'Signing out…' : 'Sign out'}</span>
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Main Warm Alabaster Clinical Canvas */}
      <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-10 lg:py-8">
        <div className="mx-auto max-w-6xl">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
