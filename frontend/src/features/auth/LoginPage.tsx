import {
  CheckCircle,
  Eye,
  EyeSlash,
  Flask,
  WarningCircle,
  WarningDiamond,
} from '@phosphor-icons/react'
import { type FormEvent, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'

import { ZenithLogo } from '../../components/brand/ZenithLogo'
import type { PractitionerRole } from './types'
import { useCurrentUser, useDemoLogin } from './useAuth'

const BETA_TEST_ACCOUNTS: {
  role: PractitionerRole
  label: string
  email: string
  summary: string
}[] = [
  {
    role: 'PHYSICIAN',
    label: 'Demo Physician',
    email: 'elena.vance@zenith.health',
    summary: 'Dr. Elena Vance, MD — Attending Physician',
  },
  {
    role: 'NURSE',
    label: 'Demo Nurse',
    email: 'maya.santos@zenith.health',
    summary: 'Maya Santos, RN — Triage & Intake',
  },
  {
    role: 'ADMIN',
    label: 'Demo Admin',
    email: 'marcus.chen@zenith.health',
    summary: 'Marcus Chen — Health Information Compliance',
  },
]

const SAMPLE_MEDICATIONS = [
  {
    medication: 'Lisinopril 10 mg tablet',
    sig: '1 tablet by mouth daily',
    source: 'Page 2',
    status: 'Verified',
    detail: null,
    tone: 'verified' as const,
  },
  {
    medication: 'Atorvastatin 20 mg tablet',
    sig: '1 tablet by mouth nightly',
    source: 'Page 2',
    status: 'Verified',
    detail: null,
    tone: 'verified' as const,
  },
  {
    medication: 'Amoxicillin-clavulanate 875 mg',
    sig: '1 tablet every 12 hours',
    source: 'Page 4',
    status: 'Allergy hold',
    detail: 'Penicillin cross-reactivity',
    tone: 'held' as const,
  },
]

export const LoginPage = () => {
  const { data: currentUser, isLoading: isCheckingSession } = useCurrentUser()
  const demoLogin = useDemoLogin()
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [formNotice, setFormNotice] = useState<string | null>(null)
  const [pendingRole, setPendingRole] = useState<PractitionerRole | null>(null)

  if (!isCheckingSession && currentUser) {
    return <Navigate to="/patients" replace />
  }

  const signInWithRole = (role: PractitionerRole) => {
    setFormNotice(null)
    setPendingRole(role)
    demoLogin.mutate(role, {
      onSuccess: () => {
        navigate('/patients', { replace: true })
      },
      onSettled: () => {
        setPendingRole(null)
      },
    })
  }

  const handleCredentialSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setFormNotice(null)

    const normalizedEmail = email.trim().toLowerCase()
    const matchedPreset = BETA_TEST_ACCOUNTS.find(
      (account) => account.email.toLowerCase() === normalizedEmail,
    )

    if (matchedPreset) {
      signInWithRole(matchedPreset.role)
      return
    }

    setFormNotice(
      'Hospital directory sign-in is not connected in this sandbox. Select a beta test account below or enter elena.vance@zenith.health.',
    )
  }

  const activeError = demoLogin.isError
    ? `Unable to complete sign-in (${demoLogin.error.detail}). Please check your connection and try again.`
    : formNotice

  return (
    <div className="min-h-[100dvh] bg-[var(--color-canvas)] text-[var(--color-ink)]">
      {/* Top Workstation Header */}
      <header className="border-b border-[var(--color-border)] bg-[var(--color-canvas)]">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5">
            <ZenithLogo className="h-7 w-7 shrink-0" title="Zenith mark" />
            <span className="text-[1.1875rem] font-semibold tracking-[-0.02em] text-[var(--color-ink)]">
              Zenith
            </span>
          </div>
          <span className="hidden text-[var(--text-xs)] text-[var(--color-ink-muted)] sm:inline">
            Clinical Chart &amp; Medication Safety
          </span>
        </div>
      </header>

      {/* Main Centered-Asymmetric Workstation */}
      <main className="mx-auto grid max-w-7xl items-start gap-8 px-4 py-8 sm:px-6 sm:py-12 lg:grid-cols-12 lg:items-center lg:gap-10 lg:px-8 lg:py-16">
        {/* Primary Clinician Sign-In Sheet */}
        <section
          id="clinician-signin-sheet"
          aria-labelledby="signin-heading"
          className="mx-auto w-full max-w-[27.5rem] lg:col-span-5 lg:mx-0"
        >
          <div className="sheet-interactive overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-sheet)]">
            <div className="p-6 sm:p-7">
              <h1
                id="signin-heading"
                className="text-[var(--text-2xl)] font-semibold leading-tight text-[var(--color-ink)]"
              >
                Sign in to Zenith
              </h1>
              <p className="mt-2 text-[var(--text-sm)] leading-relaxed text-[var(--color-ink-secondary)]">
                Enter your clinical workstation credentials to review patient charts and incoming
                records.
              </p>

              {activeError && (
                <div
                  role="alert"
                  className="sheet-interactive mt-5 flex items-start gap-2.5 rounded-[var(--radius-md)] border border-[var(--color-danger-border)] bg-[var(--color-danger-tint)] px-3.5 py-3 text-[var(--text-sm)] text-[var(--color-danger)]"
                >
                  <WarningCircle size={18} weight="regular" className="mt-0.5 shrink-0" />
                  <span className="leading-snug">{activeError}</span>
                </div>
              )}

              <form onSubmit={handleCredentialSubmit} className="mt-6 space-y-4" noValidate>
                <div>
                  <label
                    htmlFor="work-email"
                    className="block text-[var(--text-sm)] font-medium text-[var(--color-ink)]"
                  >
                    Work email
                  </label>
                  <input
                    id="work-email"
                    name="email"
                    type="email"
                    autoComplete="username"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value)
                      if (formNotice) setFormNotice(null)
                    }}
                    placeholder="name@hospital.org"
                    disabled={demoLogin.isPending}
                    className="sheet-interactive mt-1.5 block h-10 w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-3 text-[var(--text-sm)] text-[var(--color-ink)] shadow-[var(--shadow-control)] placeholder:text-[var(--color-ink-muted)] hover:border-[var(--color-ink-secondary)] focus:border-[var(--color-teal)] focus:outline-none disabled:cursor-not-allowed disabled:bg-[var(--color-surface-subtle)] disabled:opacity-70"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="work-password"
                      className="block text-[var(--text-sm)] font-medium text-[var(--color-ink)]"
                    >
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setFormNotice(
                          'Password resets are managed by your hospital IT administrator. For evaluation, select a beta test account below.',
                        )
                      }
                      className="text-[var(--text-xs)] font-medium text-[var(--color-teal)] transition-colors duration-[var(--duration-fast)] hover:text-[var(--color-teal-hover)] hover:underline"
                    >
                      Trouble signing in?
                    </button>
                  </div>

                  <div className="relative mt-1.5">
                    <input
                      id="work-password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      required
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value)
                        if (formNotice) setFormNotice(null)
                      }}
                      placeholder="Enter your password"
                      disabled={demoLogin.isPending}
                      className="sheet-interactive block h-10 w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-surface)] pr-10 pl-3 text-[var(--text-sm)] text-[var(--color-ink)] shadow-[var(--shadow-control)] placeholder:text-[var(--color-ink-muted)] hover:border-[var(--color-ink-secondary)] focus:border-[var(--color-teal)] focus:outline-none disabled:cursor-not-allowed disabled:bg-[var(--color-surface-subtle)] disabled:opacity-70"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      disabled={demoLogin.isPending}
                      className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-[var(--color-ink-muted)] transition-colors duration-[var(--duration-fast)] hover:text-[var(--color-ink)] disabled:opacity-50"
                    >
                      {showPassword ? <EyeSlash size={17} /> : <Eye size={17} />}
                    </button>
                  </div>
                </div>

                <button
                  id="primary-signin-button"
                  type="submit"
                  disabled={demoLogin.isPending}
                  className="mt-2 inline-flex h-10 w-full cursor-pointer items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-teal)] px-4 text-[var(--text-sm)] font-semibold text-white shadow-[var(--shadow-control)] transition-colors duration-[var(--duration-fast)] hover:bg-[var(--color-teal-hover)] active:bg-[var(--color-teal-active)] disabled:cursor-not-allowed disabled:opacity-65"
                >
                  {demoLogin.isPending && pendingRole === null ? 'Signing in…' : 'Sign in'}
                </button>
              </form>
            </div>

            {/* Secondary Recessed Beta Test Accounts Bar (single label, single-row presets) */}
            <div className="border-t border-[var(--color-border)] bg-[var(--color-surface-subtle)] px-5 py-3.5 sm:px-6">
              <div className="flex items-center gap-1.5 text-[var(--text-xs)] font-medium text-[var(--color-ink-secondary)]">
                <Flask size={14} weight="regular" className="shrink-0 text-[var(--color-coral)]" />
                <span>Beta test accounts</span>
              </div>

              <div className="mt-2.5 grid grid-cols-3 gap-1.5">
                {BETA_TEST_ACCOUNTS.map((account) => {
                  const isBusy = demoLogin.isPending && pendingRole === account.role
                  return (
                    <button
                      key={account.role}
                      type="button"
                      title={account.summary}
                      disabled={demoLogin.isPending}
                      onClick={() => signInWithRole(account.role)}
                      className="inline-flex h-8 cursor-pointer items-center justify-center rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-1.5 text-[0.71875rem] font-medium whitespace-nowrap text-[var(--color-ink)] transition-colors duration-[var(--duration-fast)] hover:border-[var(--color-teal)] hover:bg-[var(--color-teal-tint)] hover:text-[var(--color-teal-ink)] active:bg-[var(--color-surface-hover)] disabled:cursor-not-allowed disabled:opacity-60 sm:px-2 sm:text-[var(--text-xs)]"
                    >
                      {isBusy ? 'Opening…' : account.label}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        </section>

        {/* Right Column: Quiet Clinical Medication & Allergy Reconciliation Sheet */}
        <section
          aria-labelledby="reconciliation-preview-heading"
          className="mx-auto w-full max-w-[27.5rem] lg:col-span-7 lg:max-w-none"
        >
          <div className="sheet-interactive overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)]">
            {/* Patient Chart Strip */}
            <div className="flex flex-col gap-3 border-b border-[var(--color-border)] bg-[var(--color-surface-subtle)] px-5 py-3.5 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2
                    id="reconciliation-preview-heading"
                    className="text-[var(--text-base)] font-semibold text-[var(--color-ink)]"
                  >
                    Discharge medication review
                  </h2>
                  <span className="rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-2 py-0.5 text-[0.6875rem] font-medium whitespace-nowrap text-[var(--color-ink-muted)]">
                    Sample chart (synthetic)
                  </span>
                </div>
                <p className="mt-1 text-[var(--text-xs)] text-[var(--color-ink-secondary)] tabular-nums">
                  Arthur Pendelton · DOB 1954-08-14 · MRN 408-912 · St. Jude Discharge PDF
                </p>
              </div>

              <span className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--color-coral-border)] bg-[var(--color-coral-tint)] px-2.5 py-1 text-[var(--text-xs)] font-semibold whitespace-nowrap text-[var(--color-coral)]">
                <WarningDiamond size={14} weight="fill" className="shrink-0" />
                <span>Allergy: Penicillin (Anaphylaxis)</span>
              </span>
            </div>

            {/* Ruled Formulary Verification Table */}
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-[var(--text-sm)]">
                <thead>
                  <tr className="border-b border-[var(--color-border)] text-[var(--text-xs)] font-medium text-[var(--color-ink-muted)]">
                    <th scope="col" className="py-2.5 pr-3 pl-5 font-medium">
                      Extracted medication
                    </th>
                    <th scope="col" className="hidden px-3 py-2.5 font-medium sm:table-cell">
                      Directions
                    </th>
                    <th scope="col" className="hidden px-3 py-2.5 font-medium sm:table-cell">
                      Citation
                    </th>
                    <th scope="col" className="py-2.5 pr-5 pl-3 text-right font-medium">
                      Safety check
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border)]">
                  {SAMPLE_MEDICATIONS.map((row) => (
                    <tr key={row.medication} className="align-middle">
                      <td className="py-3 pr-3 pl-5 font-medium text-[var(--color-ink)]">
                        <div>{row.medication}</div>
                        <div className="mt-0.5 text-[var(--text-xs)] font-normal text-[var(--color-ink-muted)] tabular-nums sm:hidden">
                          {row.sig} · {row.source}
                        </div>
                      </td>
                      <td className="hidden px-3 py-3 text-[var(--color-ink-secondary)] sm:table-cell">
                        {row.sig}
                      </td>
                      <td className="hidden px-3 py-3 text-[var(--text-xs)] whitespace-nowrap text-[var(--color-ink-muted)] tabular-nums sm:table-cell">
                        {row.source}
                      </td>
                      <td className="py-3 pr-5 pl-3 text-right">
                        {row.tone === 'verified' ? (
                          <span className="inline-flex items-center gap-1 rounded-[var(--radius-sm)] bg-[var(--color-teal-tint)] px-2 py-0.5 text-[var(--text-xs)] font-medium whitespace-nowrap text-[var(--color-teal-ink)]">
                            <CheckCircle size={13} weight="fill" className="shrink-0" />
                            <span>{row.status}</span>
                          </span>
                        ) : (
                          <div className="inline-flex flex-col items-end gap-0.5">
                            <span className="inline-flex items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--color-coral-border)] bg-[var(--color-coral-tint)] px-2 py-0.5 text-[var(--text-xs)] font-semibold whitespace-nowrap text-[var(--color-coral)]">
                              <WarningDiamond size={13} weight="fill" className="shrink-0" />
                              <span>{row.status}</span>
                            </span>
                            {row.detail && (
                              <span className="text-[0.6875rem] whitespace-nowrap text-[var(--color-ink-muted)]">
                                {row.detail}
                              </span>
                            )}
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Quiet Clinical Principle Footer */}
            <div className="border-t border-[var(--color-border)] bg-[var(--color-canvas)] px-5 py-3 text-[var(--text-xs)] text-[var(--color-ink-secondary)]">
              Extracted diagnoses and medications remain held until reviewed and co-signed by an
              authorized clinician.
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}
