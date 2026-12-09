import { Eye, EyeSlash, Flask, WarningCircle } from '@phosphor-icons/react'
import { type FormEvent, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'

import mountainsImg from '../../assets/mountains.png'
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

const CLINICAL_WORKFLOW_STEPS = [
  {
    title: 'Ingest incoming records',
    detail: 'Discharge summaries, referral notes, and outside labs parsed into structured entries.',
    dotClass: 'bg-[var(--color-teal-bright)]',
  },
  {
    title: 'Flag drug–allergy conflicts',
    detail: 'Cross-reactive prescriptions are held automatically before entering the active chart.',
    dotClass: 'bg-[var(--color-coral)]',
  },
  {
    title: 'Clinician co-signature',
    detail: 'Every diagnosis and medication stays tied to its exact source page for rapid sign-off.',
    dotClass: 'bg-[var(--color-teal)]',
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
    <div className="grid min-h-[100dvh] bg-[var(--color-canvas)] text-[var(--color-ink)] lg:grid-cols-12">
      {/* Left Brand Stage — Deep Clinical Navy Anchor */}
      <aside className="relative hidden overflow-hidden bg-[var(--color-rail)] text-[var(--color-rail-ink)] lg:col-span-5 lg:flex lg:flex-col lg:justify-between lg:p-12 xl:p-14">
        {/* Cutout Mountain Peak Backdrop */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 select-none">
          <img
            src={mountainsImg}
            alt=""
            className="animate-peak-settle absolute bottom-0 left-1/2 w-[112%] max-w-none -translate-x-1/2 object-contain object-bottom opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0F2537] via-[#0F2537]/45 to-transparent" />
        </div>

        {/* Top Naked Brand Lockup */}
        <div className="relative z-10 flex items-center gap-3">
          <ZenithLogo className="h-8 w-8 shrink-0" title="Zenith mark" />
          <span className="text-[1.375rem] font-semibold tracking-[-0.025em] text-white">
            Zenith
          </span>
        </div>

        {/* Center Clinical Thesis & Vertical Safety Track */}
        <div className="relative z-10 my-auto max-w-md py-12">
          <h2 className="text-[2rem] font-semibold leading-[1.15] tracking-[-0.025em] text-white">
            Every incoming chart, safety-checked before sign-off.
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-[var(--color-rail-muted)]">
            A calm clinical workbench built for physicians, triage nurses, and compliance teams
            verifying patient records in real time.
          </p>

          <ol className="relative mt-10 space-y-6 before:absolute before:top-2 before:bottom-2 before:left-[5px] before:w-px before:bg-[var(--color-rail-border)]">
            {CLINICAL_WORKFLOW_STEPS.map((step, index) => (
              <li
                key={step.title}
                style={{ animationDelay: `${90 + index * 90}ms` }}
                className="animate-rise relative pl-7"
              >
                <span
                  aria-hidden="true"
                  className={`absolute top-1.5 left-0 h-[11px] w-[11px] rounded-full ring-4 ring-[var(--color-rail)] ${step.dotClass} ${
                    index === 1 ? 'animate-safety-pulse' : ''
                  }`}
                />
                <div className="text-sm font-semibold text-white">{step.title}</div>
                <p className="mt-1 text-xs leading-relaxed text-[var(--color-rail-muted)]">
                  {step.detail}
                </p>
              </li>
            ))}
          </ol>
        </div>

        {/* Quiet Brand Footer */}
        <div className="relative z-10 flex items-center justify-between border-t border-[var(--color-rail-border)] pt-5 text-xs text-[var(--color-rail-muted)]">
          <span>Zenith Clinical Workspace</span>
          <span>Medication Safety &amp; Chart Review</span>
        </div>
      </aside>

      {/* Right Sign-In Surface — Warm Alabaster Daylight Canvas */}
      <div className="flex flex-col lg:col-span-7">
        {/* Compact Mobile Brand Header (<1024px only) */}
        <header className="flex items-center justify-between bg-[var(--color-rail)] px-5 py-3.5 text-white lg:hidden">
          <div className="flex items-center gap-2.5">
            <ZenithLogo className="h-6 w-6 shrink-0" title="Zenith mark" />
            <span className="text-[1.125rem] font-semibold tracking-[-0.02em]">Zenith</span>
          </div>
          <span className="text-xs text-[var(--color-rail-muted)]">Clinical Workspace</span>
        </header>

        <main className="mx-auto flex w-full max-w-[26rem] flex-1 flex-col justify-center px-5 py-10 sm:px-6 lg:py-16">
          <section
            id="clinician-signin-sheet"
            aria-labelledby="signin-heading"
            className="animate-rise"
          >
            <h1
              id="signin-heading"
              className="text-2xl font-semibold leading-tight tracking-[-0.025em] text-[var(--color-ink)]"
            >
              Sign in to Zenith
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[var(--color-ink-secondary)]">
              Enter your clinical workstation credentials to open active patient charts.
            </p>

            {activeError && (
              <div
                role="alert"
                className="animate-alert-in sheet-interactive mt-5 flex items-start gap-2.5 rounded-[var(--radius-md)] border border-[var(--color-danger-border)] bg-[var(--color-danger-tint)] px-3.5 py-3 text-sm text-[var(--color-danger)]"
              >
                <WarningCircle size={18} weight="regular" className="mt-0.5 shrink-0" />
                <span className="leading-snug">{activeError}</span>
              </div>
            )}

            <form onSubmit={handleCredentialSubmit} className="mt-7 space-y-4" noValidate>
              <div>
                <label
                  htmlFor="work-email"
                  className="block text-sm font-medium text-[var(--color-ink)]"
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
                  className="sheet-interactive mt-1.5 block h-11 w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-3.5 text-sm text-[var(--color-ink)] shadow-[var(--shadow-control)] placeholder:text-[var(--color-ink-muted)] hover:border-[var(--color-ink-secondary)] focus:border-[var(--color-teal)] focus:outline-none disabled:cursor-not-allowed disabled:bg-[var(--color-surface-subtle)] disabled:opacity-70"
                />
              </div>

              <div>
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="work-password"
                    className="block text-sm font-medium text-[var(--color-ink)]"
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
                    className="cursor-pointer text-xs font-medium text-[var(--color-teal)] transition-colors duration-[var(--duration-fast)] hover:text-[var(--color-teal-hover)] hover:underline"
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
                    className="sheet-interactive block h-11 w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-surface)] pr-10 pl-3.5 text-sm text-[var(--color-ink)] shadow-[var(--shadow-control)] placeholder:text-[var(--color-ink-muted)] hover:border-[var(--color-ink-secondary)] focus:border-[var(--color-teal)] focus:outline-none disabled:cursor-not-allowed disabled:bg-[var(--color-surface-subtle)] disabled:opacity-70"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    disabled={demoLogin.isPending}
                    className="absolute inset-y-0 right-0 flex w-10 cursor-pointer items-center justify-center text-[var(--color-ink-muted)] transition-colors duration-[var(--duration-fast)] hover:text-[var(--color-ink)] disabled:opacity-50"
                  >
                    {showPassword ? <EyeSlash size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>

              <button
                id="primary-signin-button"
                type="submit"
                disabled={demoLogin.isPending}
                className="mt-2 inline-flex h-11 w-full cursor-pointer items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-teal)] px-4 text-sm font-semibold text-white shadow-[var(--shadow-control)] transition-all duration-[var(--duration-fast)] hover:bg-[var(--color-teal-hover)] active:scale-[0.99] active:bg-[var(--color-teal-active)] disabled:cursor-not-allowed disabled:opacity-65"
              >
                {demoLogin.isPending && pendingRole === null ? 'Signing in…' : 'Sign in'}
              </button>
            </form>

            {/* Secondary Recessed Beta Test Accounts Bar */}
            <div className="mt-8 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-4">
              <div className="flex items-center gap-1.5 text-xs font-medium text-[var(--color-ink-secondary)]">
                <Flask size={14} weight="regular" className="shrink-0 text-[var(--color-coral)]" />
                <span>Beta test accounts</span>
              </div>

              <div className="mt-2.5 grid grid-cols-3 gap-2">
                {BETA_TEST_ACCOUNTS.map((account) => {
                  const isBusy = demoLogin.isPending && pendingRole === account.role
                  return (
                    <button
                      key={account.role}
                      type="button"
                      title={account.summary}
                      disabled={demoLogin.isPending}
                      onClick={() => signInWithRole(account.role)}
                      className="inline-flex h-8 cursor-pointer items-center justify-center rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-2 text-xs font-medium whitespace-nowrap text-[var(--color-ink)] transition-all duration-[var(--duration-fast)] hover:border-[var(--color-coral)] hover:bg-[var(--color-coral-tint)] hover:text-[var(--color-coral-ink)] active:scale-[0.98] active:bg-[var(--color-surface-hover)] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {isBusy ? 'Opening…' : account.label}
                    </button>
                  )
                })}
              </div>
            </div>

            <p className="mt-6 text-xs text-[var(--color-ink-muted)]">
              Authorized clinical personnel only. All chart access is logged.
            </p>
          </section>
        </main>
      </div>
    </div>
  )
}
