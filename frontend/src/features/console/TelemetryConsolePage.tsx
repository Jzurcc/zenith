import { CheckCircle, LockSimple, WarningDiamond } from '@phosphor-icons/react'
import { useState } from 'react'
import { Link } from 'react-router-dom'

import { hasSmartScope } from '../auth/types'
import { useCurrentUser } from '../auth/useAuth'

type AuditCategory = 'all' | 'safety_hold' | 'chart_access' | 'session'

interface AuditEntry {
  id: string
  timestamp: string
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
    timestamp: '2026-12-06 08:15:12',
    actor: 'Dr. Elena Vance, MD',
    role: 'Physician',
    event: 'Cross-reactive beta-lactam order held (Penicillin allergy)',
    patientMrn: 'MRN 408-912',
    category: 'safety_hold',
    outcome: 'Blocked',
  },
  {
    id: 'aud-903',
    timestamp: '2026-12-06 08:14:03',
    actor: 'Maya Santos, RN',
    role: 'Nurse',
    event: 'Uploaded St. Jude Discharge Summary.pdf for reconciliation',
    patientMrn: 'MRN 408-912',
    category: 'chart_access',
    outcome: 'Recorded',
  },
  {
    id: 'aud-902',
    timestamp: '2026-12-06 07:58:44',
    actor: 'Dr. Elena Vance, MD',
    role: 'Physician',
    event: 'Co-signed outpatient metabolic panel and home statin',
    patientMrn: 'MRN 602-881',
    category: 'chart_access',
    outcome: 'Recorded',
  },
  {
    id: 'aud-901',
    timestamp: '2026-12-06 07:45:09',
    actor: 'Marcus Chen',
    role: 'Compliance Admin',
    event: 'Reviewed daily chart access and allergy override log',
    patientMrn: 'System-wide',
    category: 'session',
    outcome: 'Recorded',
  },
]

const CATEGORY_FILTERS: { id: AuditCategory; label: string }[] = [
  { id: 'all', label: 'All events' },
  { id: 'safety_hold', label: 'Safety holds' },
  { id: 'chart_access', label: 'Chart updates' },
  { id: 'session', label: 'Administrative' },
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
    <div className="space-y-6">
      <div className="border-b border-[var(--color-border)] pb-5">
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="text-[var(--text-2xl)] font-semibold text-[var(--color-ink)]">
            Access &amp; Safety Audit Log
          </h1>
          {canReadAudit && (
            <span className="rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] bg-[var(--color-surface-subtle)] px-2 py-0.5 text-[var(--text-xs)] font-medium text-[var(--color-ink-muted)]">
              Sample audit events (synthetic)
            </span>
          )}
        </div>
        <p className="mt-1 text-[var(--text-sm)] text-[var(--color-ink-secondary)]">
          Chronological record of chart access, document reconciliation, and medication allergy
          holds.
        </p>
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
                className="text-[var(--text-base)] font-semibold text-[var(--color-ink)]"
              >
                Restricted to Health Information Compliance
              </h2>
              <p className="mt-1 max-w-2xl text-[var(--text-sm)] text-[var(--color-ink-secondary)]">
                You are signed in as <strong>{user.full_name}</strong> ({user.department}). System
                audit trails are limited to authorized compliance administrators under hospital
                privacy policy.
              </p>
              <div className="mt-4">
                <Link
                  to="/patients"
                  className="inline-flex h-8 items-center rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-3 text-[var(--text-xs)] font-medium text-[var(--color-ink)] no-underline hover:border-[var(--color-teal)] hover:text-[var(--color-teal)]"
                >
                  Return to patient charts
                </Link>
              </div>
            </div>
          </div>
        </section>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-1 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-1 sm:w-fit">
            {CATEGORY_FILTERS.map((item) => {
              const isSelected = category === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setCategory(item.id)}
                  className={`h-7 cursor-pointer rounded-[var(--radius-sm)] px-3 text-[var(--text-xs)] font-medium transition-colors duration-[var(--duration-fast)] ${
                    isSelected
                      ? 'bg-[var(--color-surface)] text-[var(--color-ink)] shadow-[var(--shadow-control)]'
                      : 'text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)]'
                  }`}
                >
                  {item.label}
                </button>
              )
            })}
          </div>

          <div className="overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)]">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-[var(--text-sm)]">
                <thead>
                  <tr className="border-b border-[var(--color-border)] bg-[var(--color-surface-subtle)] text-[var(--text-xs)] font-medium text-[var(--color-ink-muted)]">
                    <th scope="col" className="py-2.5 pr-4 pl-5 font-medium">
                      Timestamp
                    </th>
                    <th scope="col" className="px-3 py-2.5 font-medium">
                      Clinician / Actor
                    </th>
                    <th scope="col" className="px-3 py-2.5 font-medium">
                      Clinical event
                    </th>
                    <th scope="col" className="px-3 py-2.5 font-medium">
                      Chart
                    </th>
                    <th scope="col" className="py-2.5 pr-5 pl-3 text-right font-medium">
                      Outcome
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border)]">
                  {visibleEntries.map((entry) => (
                    <tr key={entry.id} className="hover:bg-[var(--color-canvas)]">
                      <td className="py-3.5 pr-4 pl-5 text-[var(--text-xs)] text-[var(--color-ink-secondary)] tabular-nums">
                        {entry.timestamp}
                      </td>
                      <td className="px-3 py-3.5">
                        <div className="font-medium text-[var(--color-ink)]">{entry.actor}</div>
                        <div className="text-[var(--text-xs)] text-[var(--color-ink-muted)]">
                          {entry.role}
                        </div>
                      </td>
                      <td className="px-3 py-3.5 text-[var(--color-ink)]">{entry.event}</td>
                      <td className="px-3 py-3.5 text-[var(--text-xs)] text-[var(--color-ink-secondary)] tabular-nums">
                        {entry.patientMrn}
                      </td>
                      <td className="py-3.5 pr-5 pl-3 text-right whitespace-nowrap">
                        {entry.outcome === 'Blocked' ? (
                          <span className="inline-flex items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--color-coral-border)] bg-[var(--color-coral-tint)] px-2 py-0.5 text-[var(--text-xs)] font-semibold whitespace-nowrap text-[var(--color-coral)]">
                            <WarningDiamond size={13} weight="fill" className="shrink-0" />
                            <span>Safety hold</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-[var(--radius-sm)] bg-[var(--color-teal-tint)] px-2 py-0.5 text-[var(--text-xs)] font-medium whitespace-nowrap text-[var(--color-teal-ink)]">
                            <CheckCircle size={13} weight="fill" className="shrink-0" />
                            <span>Recorded</span>
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
