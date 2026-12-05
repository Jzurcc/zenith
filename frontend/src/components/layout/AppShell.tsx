import { SignOut } from '@phosphor-icons/react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'

import { useCurrentUser, useLogout } from '../../features/auth/useAuth'
import type { PractitionerRole } from '../../features/auth/types'
import { ZenithLogo } from '../brand/ZenithLogo'

const ROLE_LABELS: Record<PractitionerRole, string> = {
  PHYSICIAN: 'Physician',
  NURSE: 'Nurse',
  ADMIN: 'Admin',
}

const ROLE_STYLES: Record<PractitionerRole, string> = {
  PHYSICIAN:
    'border-[var(--color-border)] bg-[var(--color-teal-tint)] text-[var(--color-teal-ink)]',
  NURSE:
    'border-[var(--color-coral-border)] bg-[var(--color-coral-tint)] text-[var(--color-coral)]',
  ADMIN:
    'border-[var(--color-border-strong)] bg-[var(--color-surface-subtle)] text-[var(--color-ink-secondary)]',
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
    <div className="min-h-[100dvh] bg-[var(--color-canvas)] text-[var(--color-ink)]">
      <header className="sticky top-0 z-30 border-b border-[var(--color-border)] bg-[var(--color-surface)]">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 px-4 sm:gap-4 sm:px-6 lg:px-8">
          {/* Brand + Primary Navigation */}
          <div className="flex min-w-0 items-center gap-3 sm:gap-5">
            <NavLink
              to="/patients"
              className="flex shrink-0 items-center gap-2 rounded-[var(--radius-sm)] py-1 text-[var(--color-ink)] no-underline"
            >
              <ZenithLogo className="h-6 w-6 shrink-0" title="Zenith" />
              <span className="hidden text-[1.0625rem] font-semibold tracking-[-0.02em] sm:inline">
                Zenith
              </span>
            </NavLink>

            <span aria-hidden="true" className="h-5 w-px shrink-0 bg-[var(--color-border)]" />

            <nav aria-label="Clinical workspace" className="flex items-center gap-1">
              <NavLink
                to="/patients"
                className={({ isActive }) =>
                  `inline-flex h-8 items-center rounded-[var(--radius-sm)] px-2.5 text-[var(--text-xs)] font-medium whitespace-nowrap no-underline transition-colors duration-[var(--duration-fast)] sm:px-3 sm:text-[var(--text-sm)] ${
                    isActive
                      ? 'bg-[var(--color-teal-tint)] text-[var(--color-teal-ink)]'
                      : 'text-[var(--color-ink-secondary)] hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-ink)]'
                  }`
                }
              >
                Patients
              </NavLink>

              <NavLink
                to="/console"
                className={({ isActive }) =>
                  `inline-flex h-8 items-center rounded-[var(--radius-sm)] px-2.5 text-[var(--text-xs)] font-medium whitespace-nowrap no-underline transition-colors duration-[var(--duration-fast)] sm:px-3 sm:text-[var(--text-sm)] ${
                    isActive
                      ? 'bg-[var(--color-teal-tint)] text-[var(--color-teal-ink)]'
                      : 'text-[var(--color-ink-secondary)] hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-ink)]'
                  }`
                }
              >
                Audit Log
              </NavLink>
            </nav>
          </div>

          {/* Clinician Identity + Isolated Session Sign-Out */}
          {user && (
            <div className="flex shrink-0 items-center gap-2.5 sm:gap-4">
              <div className="flex items-center gap-2">
                <span className="hidden text-[var(--text-sm)] font-medium whitespace-nowrap text-[var(--color-ink)] md:inline">
                  {user.full_name}
                </span>
                <span
                  className={`inline-flex items-center rounded-[var(--radius-sm)] border px-2 py-0.5 text-[var(--text-xs)] font-medium whitespace-nowrap ${ROLE_STYLES[user.practitioner_role]}`}
                >
                  {ROLE_LABELS[user.practitioner_role]}
                </span>
              </div>

              <div className="border-l border-[var(--color-border)] pl-2.5 sm:pl-4">
                <button
                  type="button"
                  onClick={handleSignOut}
                  disabled={logout.isPending}
                  className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-2.5 text-[var(--text-xs)] font-medium whitespace-nowrap text-[var(--color-ink-secondary)] transition-colors duration-[var(--duration-fast)] hover:border-[var(--color-danger)] hover:bg-[var(--color-danger-tint)] hover:text-[var(--color-danger)] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <SignOut size={14} weight="regular" className="shrink-0" />
                  <span>{logout.isPending ? 'Signing out…' : 'Sign out'}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <Outlet />
      </main>
    </div>
  )
}
