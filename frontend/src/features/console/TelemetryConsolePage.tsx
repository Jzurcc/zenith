import { CheckCircle, LockSimple, WarningDiamond } from '@phosphor-icons/react'
import { useState } from 'react'
import { Link } from 'react-router-dom'

import { hasSmartScope } from '../auth/types'
import { useCurrentUser } from '../auth/useAuth'

type AuditCategory = 'all' | 'safety_hold' | 'chart_access' | 'session'

interface AuditEntry {
  id: string
  time: string
  fullTimestamp: string
  actor: string
  role: string
  event: string
  patientMrn: string
  category: Exclude<AuditCategory, 'all'>
  outcome: 'Blocked' | 'Recorded'
}

const SAMPLE_AUDIT_ENTRIES: AuditEntry[] = [
  {
    id: 'aud-904',
    time: '08:15',
    fullTimestamp: '2026-12-06 08:15:12',
    actor: 'Dr. Elena Vance, MD',
    role: 'Physician',
    event: 'Beta-lactam held (Penicillin allergy)',
    patientMrn: '408-912',
    category: 'safety_hold',
    outcome: 'Blocked',
  },
  {
    id: 'aud-903',
    time: '08:14',
    fullTimestamp: '2026-12-06 08:14:03',
    actor: 'Maya Santos, RN',
    role: 'Nurse',
    event: 'Uploaded St. Jude Discharge Summary.pdf',
    patientMrn: '408-912',
    category: 'chart_access',
    outcome: 'Recorded',
  },
  {
    id: 'aud-902',
    time: '07:58',
    fullTimestamp: '2026-12-06 07:58:44',
    actor: 'Dr. Elena Vance, MD',
    role: 'Physician',
    event: 'Co-signed metabolic panel & home statin',
    patientMrn: '602-881',
    category: 'chart_access',
    outcome: 'Recorded',
  },
  {
    id: 'aud-901',
    time: '07:45',
    fullTimestamp: '2026-12-06 07:45:09',
    actor: 'Marcus Chen',
    role: 'Admin',
    event: 'Reviewed daily access & override log',
    patientMrn: 'System',
    category: 'session',
    outcome: 'Recorded',
  },
]

const CATEGORY_FILTERS: { id: AuditCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'safety_hold', label: 'Holds' },
  { id: 'chart_access', label: 'Charts' },
  { id: 'session', label: 'Admin' },
]

export const TelemetryConsolePage = () => {
  const { data: user } = useCurrentUser()
  const [category, setCategory] = useState<AuditCategory>('all')

  if (!user) return null

  const canReadAudit = hasSmartScope(user.scopes, 'user/AuditEvent.rs')
  const visibleEntries = SAMPLE_AUDIT_ENTRIES.filter(
    (entry) => category === 'all' || entry.category === category,
  )

  return (
    <div className="animate-rise space-y-5">
      <div className="flex items-baseline gap-2.5">
        <h1 className="text-2xl font-semibold tracking-[-0.025em] text-[var(--color-ink)]">
          Audit Log
        </h1>
        {canReadAudit && (
          <span className="text-xs text-[var(--color-ink-muted)] tabular-nums">
            {visibleEntries.length}
          </span>
        )}
      </div>

      {!canReadAudit ? (
        <section
          aria-labelledby="restricted-audit-heading"
          className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-6"
        >
          <div className="flex items-start gap-3">
            <LockSimple
              size={20}
              weight="regular"
              className="mt-0.5 shrink-0 text-[var(--color-coral)]"
            />
            <div>
              <h2
                id="restricted-audit-heading"
                className="text-base font-semibold text-[var(--color-ink)]"
              >
                Compliance access required
              </h2>
              <p className="mt-1 max-w-lg text-sm text-[var(--color-ink-secondary)]">
                Audit logs are limited to Compliance Administrators. Signed in as{' '}
                <strong>{user.full_name}</strong>.
              </p>
              <div className="mt-4">
                <Link
                  to="/patients"
                  className="inline-flex h-8 items-center rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-3 text-xs font-medium text-[var(--color-ink)] no-underline hover:border-[var(--color-teal)] hover:text-[var(--color-teal)]"
                >
                  Back to Patients
                </Link>
              </div>
            </div>
          </div>
        </section>
      ) : (
        <>
          <div
            role="tablist"
            aria-label="Filter audit events"
            className="flex flex-wrap gap-5 border-b border-[var(--color-border)]"
          >
            {CATEGORY_FILTERS.map((item) => {
              const isSelected = category === item.id
              const isHold = item.id === 'safety_hold'
              return (
                <button
                  key={item.id}
                  role="tab"
                  aria-selected={isSelected}
                  type="button"
                  onClick={() => setCategory(item.id)}
                  className={`relative inline-flex cursor-pointer items-center gap-1.5 pb-3 text-sm font-medium whitespace-nowrap transition-colors duration-[var(--duration-fast)] ${
                    isSelected
                      ? isHold
                        ? 'text-[var(--color-coral-ink)]'
                        : 'text-[var(--color-ink)]'
                      : 'text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
                  }`}
                >
                  {isHold && (
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 rounded-full bg-[var(--color-coral)]"
                    />
                  )}
                  <span>{item.label}</span>
                  {isSelected && (
                    <span
                      aria-hidden="true"
                      className={`absolute right-0 bottom-0 left-0 h-0.5 rounded-full ${
                        isHold ? 'bg-[var(--color-coral)]' : 'bg-[var(--color-teal)]'
                      }`}
                    />
                  )}
                </button>
              )
            })}
          </div>

          <div className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)]">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--color-border)] bg-[var(--color-surface-subtle)] text-xs font-medium text-[var(--color-ink-muted)]">
                  <th scope="col" className="rounded-tl-[var(--radius-lg)] py-2.5 pr-4 pl-5 font-medium">
                    Time
                  </th>
                  <th scope="col" className="px-3 py-2.5 font-medium">
                    Staff
                  </th>
                  <th scope="col" className="px-3 py-2.5 font-medium">
                    Event
                  </th>
                  <th scope="col" className="px-3 py-2.5 font-medium">
                    MRN
                  </th>
                  <th
                    scope="col"
                    className="rounded-tr-[var(--radius-lg)] py-2.5 pr-5 pl-3 text-right font-medium"
                  >
                    State
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border)]">
                {visibleEntries.map((entry) => (
                  <tr key={entry.id} className="hover:bg-[var(--color-canvas)]">
                    <td
                      title={entry.fullTimestamp}
                      className="py-3.5 pr-4 pl-5 text-xs whitespace-nowrap text-[var(--color-ink-secondary)] tabular-nums"
                    >
                      {entry.time}
                    </td>
                    <td className="px-3 py-3.5 whitespace-nowrap">
                      <span className="font-medium text-[var(--color-ink)]">{entry.actor}</span>
                    </td>
                    <td className="px-3 py-3.5 text-[var(--color-ink)]">{entry.event}</td>
                    <td className="px-3 py-3.5 text-xs whitespace-nowrap text-[var(--color-ink-secondary)] tabular-nums">
                      {entry.patientMrn}
                    </td>
                    <td className="py-3.5 pr-5 pl-3 text-right whitespace-nowrap">
                      {entry.outcome === 'Blocked' ? (
                        <span
                          aria-label="Safety hold"
                          className="group/tip relative inline-flex h-7 w-7 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--color-coral-border)] bg-[var(--color-coral-tint)] text-[var(--color-coral)]"
                        >
                          <WarningDiamond size={15} weight="fill" />
                          <span
                            role="tooltip"
                            className="pointer-events-none absolute right-0 bottom-full z-20 mb-2 hidden rounded-[var(--radius-sm)] bg-[var(--color-rail)] px-2.5 py-1 text-xs font-medium whitespace-nowrap text-white shadow-md group-hover/tip:block"
                          >
                            Safety hold
                          </span>
                        </span>
                      ) : (
                        <span
                          aria-label="Recorded"
                          className="group/tip relative inline-flex h-7 w-7 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--color-teal-tint)] text-[var(--color-teal)]"
                        >
                          <CheckCircle size={15} weight="fill" />
                          <span
                            role="tooltip"
                            className="pointer-events-none absolute right-0 bottom-full z-20 mb-2 hidden rounded-[var(--radius-sm)] bg-[var(--color-rail)] px-2.5 py-1 text-xs font-medium whitespace-nowrap text-white shadow-md group-hover/tip:block"
                          >
                            Recorded
                          </span>
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  )
}
