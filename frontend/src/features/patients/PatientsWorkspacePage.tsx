import {
  CaretRight,
  CheckCircle,
  Clock,
  FileArrowUp,
  FilePdf,
  FolderOpen,
  MagnifyingGlass,
  ShieldWarning,
  UploadSimple,
  WarningDiamond,
  X,
} from '@phosphor-icons/react'
import { type KeyboardEvent, useMemo, useState } from 'react'

import { hasSmartScope } from '../auth/types'
import { useCurrentUser } from '../auth/useAuth'

type ChartReviewState = 'allergy_hold' | 'needs_review' | 'verified'
type FilterTab = 'all' | ChartReviewState

interface PatientChartItem {
  id: string
  name: string
  mrn: string
  dob: string
  ageSex: string
  unit: string
  allergy: string | null
  allergySeverity?: string
  recentDocument: string
  receivedAt: string
  reviewState: ChartReviewState
  pendingItems: number
  proposedMedication: string
  clinicalNote: string
}

const SANDBOX_PATIENTS: PatientChartItem[] = [
  {
    id: 'pat-408912',
    name: 'Arthur Pendelton',
    mrn: '408-912',
    dob: '1954-08-14',
    ageSex: '72M',
    unit: 'Internal Medicine',
    allergy: 'Penicillin',
    allergySeverity: 'Anaphylaxis',
    recentDocument: 'St. Jude Discharge Summary.pdf',
    receivedAt: '08:14',
    reviewState: 'allergy_hold',
    pendingItems: 1,
    proposedMedication: 'Amoxicillin-clavulanate 875 mg PO q12h',
    clinicalNote: 'Cross-reactive beta-lactam held against Penicillin anaphylaxis (Page 4).',
  },
  {
    id: 'pat-519204',
    name: 'Clara Morales',
    mrn: '519-204',
    dob: '1981-03-22',
    ageSex: '45F',
    unit: 'Cardiology',
    allergy: 'Sulfonamides',
    allergySeverity: 'Rash',
    recentDocument: 'Mercy Cardiology Consult.pdf',
    receivedAt: '09:02',
    reviewState: 'needs_review',
    pendingItems: 3,
    proposedMedication: 'Metoprolol succinate 25 mg PO daily',
    clinicalNote: '3 medication and diagnosis updates from cardiology consult awaiting review.',
  },
  {
    id: 'pat-734119',
    name: 'Evelyn Okafor',
    mrn: '734-119',
    dob: '1949-06-30',
    ageSex: '77F',
    unit: 'Geriatrics',
    allergy: 'Cephalexin',
    allergySeverity: 'Urticaria',
    recentDocument: 'Skilled Nursing Transfer Note.pdf',
    receivedAt: '09:47',
    reviewState: 'needs_review',
    pendingItems: 1,
    proposedMedication: 'Apixaban 2.5 mg PO twice daily',
    clinicalNote: 'Anticoagulation continuation from transfer note (Page 1) awaiting sign-off.',
  },
  {
    id: 'pat-602881',
    name: 'David Lin',
    mrn: '602-881',
    dob: '1968-11-05',
    ageSex: '58M',
    unit: 'Primary Care',
    allergy: null,
    recentDocument: 'Comprehensive Metabolic Panel.pdf',
    receivedAt: 'Yesterday',
    reviewState: 'verified',
    pendingItems: 0,
    proposedMedication: 'Rosuvastatin 10 mg PO nightly',
    clinicalNote: 'Labs and home medications reconciled and co-signed.',
  },
]

const FILTER_TABS: { id: FilterTab; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'allergy_hold', label: 'Holds' },
  { id: 'needs_review', label: 'Pending' },
  { id: 'verified', label: 'Clear' },
]

export const PatientsWorkspacePage = () => {
  const { data: user } = useCurrentUser()
  const [query, setQuery] = useState('')
  const [activeTab, setActiveTab] = useState<FilterTab>('all')
  const [selectedId, setSelectedId] = useState<string>('pat-408912')
  const [actionBanner, setActionBanner] = useState<string | null>(null)

  const tabCounts = useMemo(
    () => ({
      all: SANDBOX_PATIENTS.length,
      allergy_hold: SANDBOX_PATIENTS.filter((p) => p.reviewState === 'allergy_hold').length,
      needs_review: SANDBOX_PATIENTS.filter((p) => p.reviewState === 'needs_review').length,
      verified: SANDBOX_PATIENTS.filter((p) => p.reviewState === 'verified').length,
    }),
    [],
  )

  const filteredPatients = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    return SANDBOX_PATIENTS.filter((patient) => {
      const matchesTab = activeTab === 'all' || patient.reviewState === activeTab
      const matchesQuery =
        normalized.length === 0 ||
        patient.name.toLowerCase().includes(normalized) ||
        patient.mrn.toLowerCase().includes(normalized) ||
        patient.recentDocument.toLowerCase().includes(normalized)
      return matchesTab && matchesQuery
    })
  }, [activeTab, query])

  if (!user) return null

  const canPrescribe = hasSmartScope(user.scopes, 'user/MedicationRequest.c')
  const canUploadDocs = hasSmartScope(user.scopes, 'user/DocumentReference.c')
  const selectedPatient =
    filteredPatients.find((item) => item.id === selectedId) ?? filteredPatients[0] ?? null

  const handleRowKeyDown = (event: KeyboardEvent<HTMLTableRowElement>, patientId: string) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      setSelectedId(patientId)
    }
  }

  return (
    <div className="animate-rise space-y-5">
      {/* Compact Header & Icon-Led Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold tracking-[-0.025em] text-[var(--color-ink)]">
          Patients
        </h1>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={!canUploadDocs}
            onClick={() =>
              setActionBanner('Document upload is in sandbox preview. Click any row to inspect.')
            }
            title={canUploadDocs ? 'Upload clinical PDF' : 'Read-only role'}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-3 text-sm font-medium whitespace-nowrap text-[var(--color-ink)] shadow-[var(--shadow-control)] transition-colors duration-[var(--duration-fast)] hover:border-[var(--color-ink-secondary)] hover:bg-[var(--color-surface-subtle)] disabled:cursor-not-allowed disabled:opacity-55"
          >
            <UploadSimple size={16} weight="regular" className="shrink-0" />
            <span>Upload</span>
          </button>

          <button
            id="import-patient-button"
            type="button"
            onClick={() =>
              setActionBanner('Patient import is disabled in sandbox preview.')
            }
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[var(--radius-md)] bg-[var(--color-teal)] px-3.5 text-sm font-semibold whitespace-nowrap text-white shadow-[var(--shadow-control)] transition-all duration-[var(--duration-fast)] hover:bg-[var(--color-teal-hover)] active:scale-[0.985] active:bg-[var(--color-teal-active)]"
          >
            <FileArrowUp size={16} weight="regular" className="shrink-0" />
            <span>Import</span>
          </button>
        </div>
      </div>

      {/* Dismissible Inline Feedback */}
      {actionBanner && (
        <div
          role="status"
          className="animate-alert-in sheet-interactive flex items-center justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--color-teal-border)] bg-[var(--color-teal-tint)] px-3.5 py-2 text-sm text-[var(--color-teal-ink)]"
        >
          <span>{actionBanner}</span>
          <button
            type="button"
            aria-label="Dismiss message"
            onClick={() => setActionBanner(null)}
            className="inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-[var(--radius-sm)] text-[var(--color-teal-ink)] hover:bg-white/60"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* 1-Word Triage Tabs & Search */}
      <div className="flex flex-col justify-between gap-3 border-b border-[var(--color-border)] pb-3 sm:flex-row sm:items-center sm:pb-0">
        <div role="tablist" aria-label="Filter patient charts" className="flex flex-wrap gap-5">
          {FILTER_TABS.map((tab) => {
            const isSelected = activeTab === tab.id
            const isHoldTab = tab.id === 'allergy_hold'
            return (
              <button
                key={tab.id}
                role="tab"
                aria-selected={isSelected}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`relative inline-flex cursor-pointer items-center gap-1.5 pb-3 text-sm font-medium whitespace-nowrap transition-colors duration-[var(--duration-fast)] ${
                  isSelected
                    ? isHoldTab
                      ? 'text-[var(--color-coral-ink)]'
                      : 'text-[var(--color-ink)]'
                    : 'text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
                }`}
              >
                {isHoldTab && (
                  <span
                    aria-hidden="true"
                    className="animate-safety-pulse h-2 w-2 rounded-full bg-[var(--color-coral)]"
                  />
                )}
                <span>{tab.label}</span>
                <span className="text-xs font-normal text-[var(--color-ink-muted)] tabular-nums">
                  {tabCounts[tab.id]}
                </span>
                {isSelected && (
                  <span
                    aria-hidden="true"
                    className={`absolute right-0 bottom-0 left-0 h-0.5 rounded-full ${
                      isHoldTab ? 'bg-[var(--color-coral)]' : 'bg-[var(--color-teal)]'
                    }`}
                  />
                )}
              </button>
            )
          })}
        </div>

        <div className="relative w-full sm:mb-2 sm:w-56">
          <MagnifyingGlass
            size={15}
            className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[var(--color-ink-muted)]"
          />
          <input
            type="search"
            aria-label="Search patients by name, MRN, or document"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search…"
            className="sheet-interactive block h-8 w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-surface)] pr-3 pl-8 text-sm text-[var(--color-ink)] placeholder:text-[var(--color-ink-muted)] hover:border-[var(--color-ink-secondary)] focus:border-[var(--color-teal)] focus:outline-none"
          />
        </div>
      </div>

      {/* Glanceable Master-Detail Workbench */}
      <div className="grid items-start gap-6 xl:grid-cols-12">
        {/* Left Pane (7 cols): Low-Noise Icon-Led Roster */}
        <div className="sheet-interactive rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] xl:col-span-7">
          {filteredPatients.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
              <FolderOpen size={24} className="text-[var(--color-ink-muted)]" />
              <p className="mt-2.5 text-sm font-medium text-[var(--color-ink)]">No matching charts</p>
              <button
                type="button"
                onClick={() => {
                  setQuery('')
                  setActiveTab('all')
                }}
                className="mt-3 inline-flex h-8 cursor-pointer items-center rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-3 text-xs font-medium text-[var(--color-ink)] hover:border-[var(--color-teal)] hover:text-[var(--color-teal)]"
              >
                Reset
              </button>
            </div>
          ) : (
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--color-border)] bg-[var(--color-surface-subtle)] text-xs font-medium text-[var(--color-ink-muted)]">
                  <th scope="col" className="rounded-tl-[var(--radius-lg)] py-2.5 pr-3 pl-5 font-medium">
                    Patient
                  </th>
                  <th scope="col" className="px-3 py-2.5 font-medium whitespace-nowrap">
                    MRN
                  </th>
                  <th scope="col" className="hidden px-3 py-2.5 font-medium sm:table-cell">
                    Allergy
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
                {filteredPatients.map((patient) => {
                  const isSelected = selectedPatient?.id === patient.id
                  const isAllergyHold = patient.reviewState === 'allergy_hold'
                  const isSevereAllergy = patient.allergySeverity === 'Anaphylaxis'
                  return (
                    <tr
                      key={patient.id}
                      tabIndex={0}
                      aria-selected={isSelected}
                      onClick={() => setSelectedId(patient.id)}
                      onKeyDown={(e) => handleRowKeyDown(e, patient.id)}
                      className={`group cursor-pointer transition-colors duration-[var(--duration-fast)] focus-visible:-outline-offset-2 ${
                        isSelected
                          ? 'bg-[var(--color-teal-tint)]'
                          : isAllergyHold
                            ? 'bg-[var(--color-coral-tint)]/45 hover:bg-[var(--color-coral-tint)]/80'
                            : 'hover:bg-[var(--color-canvas)]'
                      }`}
                    >
                      <td className="py-3.5 pr-3 pl-5 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <span className="font-semibold text-[var(--color-ink)]">
                            {patient.name}
                          </span>
                          <CaretRight
                            size={13}
                            weight="bold"
                            className={`shrink-0 transition-all duration-[var(--duration-fast)] ${
                              isSelected
                                ? 'translate-x-0 text-[var(--color-teal)] opacity-100'
                                : '-translate-x-1 text-[var(--color-ink-muted)] opacity-0 group-hover:translate-x-0 group-hover:opacity-60'
                            }`}
                          />
                        </div>
                        <div className="text-xs text-[var(--color-ink-muted)]">{patient.unit}</div>
                      </td>

                      <td
                        title={`DOB ${patient.dob}`}
                        className="px-3 py-3.5 text-xs whitespace-nowrap text-[var(--color-ink-secondary)] tabular-nums"
                      >
                        <span className="font-medium text-[var(--color-ink)]">{patient.mrn}</span>
                        <span className="ml-2 text-[var(--color-ink-muted)]">{patient.ageSex}</span>
                      </td>

                      <td className="hidden px-3 py-3.5 sm:table-cell">
                        {patient.allergy ? (
                          <span
                            title={`${patient.allergy} (${patient.allergySeverity ?? 'Documented'})`}
                            className="inline-flex items-center gap-1.5 text-xs whitespace-nowrap text-[var(--color-ink)]"
                          >
                            <span
                              aria-hidden="true"
                              className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                                isSevereAllergy
                                  ? 'bg-[var(--color-coral)]'
                                  : 'bg-[var(--color-border-strong)]'
                              }`}
                            />
                            <span>{patient.allergy}</span>
                          </span>
                        ) : (
                          <span className="text-xs text-[var(--color-ink-muted)]">—</span>
                        )}
                      </td>

                      {/* Glanceable Icon-First Status with Hover Tooltip */}
                      <td className="py-3.5 pr-5 pl-3 text-right whitespace-nowrap tabular-nums">
                        <div className="relative inline-flex justify-end">
                          {patient.reviewState === 'allergy_hold' && (
                            <span
                              aria-label="Allergy hold"
                              className="group/tip relative inline-flex h-7 w-7 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--color-coral-border)] bg-[var(--color-coral-tint)] text-[var(--color-coral)]"
                            >
                              <WarningDiamond size={15} weight="fill" />
                              <span
                                role="tooltip"
                                className="pointer-events-none absolute right-0 bottom-full z-20 mb-2 hidden rounded-[var(--radius-sm)] bg-[var(--color-rail)] px-2.5 py-1 text-xs font-medium whitespace-nowrap text-white shadow-md group-hover/tip:block"
                              >
                                Allergy hold · {patient.allergy}
                              </span>
                            </span>
                          )}

                          {patient.reviewState === 'needs_review' && (
                            <span
                              aria-label={`${patient.pendingItems} pending`}
                              className="group/tip relative inline-flex h-7 items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] bg-[var(--color-surface-subtle)] px-2 text-xs font-semibold text-[var(--color-ink-secondary)]"
                            >
                              <Clock size={13} weight="bold" />
                              <span>{patient.pendingItems}</span>
                              <span
                                role="tooltip"
                                className="pointer-events-none absolute right-0 bottom-full z-20 mb-2 hidden rounded-[var(--radius-sm)] bg-[var(--color-rail)] px-2.5 py-1 text-xs font-medium whitespace-nowrap text-white shadow-md group-hover/tip:block"
                              >
                                {patient.pendingItems} pending review
                              </span>
                            </span>
                          )}

                          {patient.reviewState === 'verified' && (
                            <span
                              aria-label="Verified"
                              className="group/tip relative inline-flex h-7 w-7 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--color-teal-tint)] text-[var(--color-teal)]"
                            >
                              <CheckCircle size={15} weight="fill" />
                              <span
                                role="tooltip"
                                className="pointer-events-none absolute right-0 bottom-full z-20 mb-2 hidden rounded-[var(--radius-sm)] bg-[var(--color-rail)] px-2.5 py-1 text-xs font-medium whitespace-nowrap text-white shadow-md group-hover/tip:block"
                              >
                                Verified
                              </span>
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* Right Pane (5 cols): Full Clinical Details on Demand */}
        {selectedPatient && (
          <section
            key={selectedPatient.id}
            aria-label={`Chart inspector for ${selectedPatient.name}`}
            className="animate-inspector-swap sheet-interactive rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-sheet)] xl:sticky xl:top-6 xl:col-span-5"
          >
            {/* Inspector Header */}
            <div className="border-b border-[var(--color-border)] px-5 py-4">
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="text-lg font-semibold text-[var(--color-ink)]">
                  {selectedPatient.name}
                </h2>
                <span className="text-xs text-[var(--color-ink-muted)] tabular-nums">
                  {selectedPatient.ageSex} · {selectedPatient.mrn}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-[var(--color-ink-secondary)] tabular-nums">
                DOB {selectedPatient.dob} · {selectedPatient.unit}
              </p>

              {/* Glanceable Allergy Bar */}
              <div className="mt-3">
                {selectedPatient.allergy ? (
                  <div className="flex items-center gap-2 rounded-[var(--radius-md)] border border-[var(--color-coral-border)] bg-[var(--color-coral-tint)] px-3 py-2 text-xs">
                    <ShieldWarning
                      size={15}
                      weight="fill"
                      className="shrink-0 text-[var(--color-coral)]"
                    />
                    <span className="font-semibold text-[var(--color-coral-ink)]">
                      {selectedPatient.allergy}
                      {selectedPatient.allergySeverity
                        ? ` · ${selectedPatient.allergySeverity}`
                        : ''}
                    </span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 rounded-[var(--radius-md)] border border-[var(--color-teal-border)] bg-[var(--color-teal-tint)] px-3 py-2 text-xs font-medium text-[var(--color-teal-ink)]">
                    <CheckCircle
                      size={14}
                      weight="fill"
                      className="shrink-0 text-[var(--color-teal)]"
                    />
                    <span>No known drug allergies</span>
                  </div>
                )}
              </div>
            </div>

            {/* Structured Clinical Details */}
            <dl className="space-y-3.5 px-5 py-4">
              <div>
                <dt className="text-xs font-medium text-[var(--color-ink-muted)]">Source</dt>
                <dd className="mt-1 flex items-center justify-between gap-2 text-sm text-[var(--color-ink)]">
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <FilePdf size={15} className="shrink-0 text-[var(--color-teal)]" />
                    <span className="truncate">{selectedPatient.recentDocument}</span>
                  </span>
                  <span className="shrink-0 text-xs text-[var(--color-ink-muted)] tabular-nums">
                    {selectedPatient.receivedAt}
                  </span>
                </dd>
              </div>

              <div>
                <dt className="text-xs font-medium text-[var(--color-ink-muted)]">Proposed Rx</dt>
                <dd className="mt-1 text-sm font-semibold text-[var(--color-ink)]">
                  {selectedPatient.proposedMedication}
                </dd>
              </div>

              <div>
                <dt className="text-xs font-medium text-[var(--color-ink-muted)]">Note</dt>
                <dd className="mt-1 text-sm leading-relaxed text-[var(--color-ink-secondary)]">
                  {selectedPatient.clinicalNote}
                </dd>
              </div>
            </dl>

            {/* Action Footer */}
            <div className="border-t border-[var(--color-border)] bg-[var(--color-surface-subtle)] px-5 py-3.5">
              {canPrescribe ? (
                <button
                  type="button"
                  onClick={() =>
                    setActionBanner(
                      `Medication review for ${selectedPatient.name} is in sandbox preview.`,
                    )
                  }
                  className="inline-flex h-9 w-full cursor-pointer items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-teal)] px-4 text-sm font-semibold text-white shadow-[var(--shadow-control)] transition-all duration-[var(--duration-fast)] hover:bg-[var(--color-teal-hover)] active:scale-[0.985] active:bg-[var(--color-teal-active)]"
                >
                  Review chart
                </button>
              ) : (
                <p className="text-center text-xs text-[var(--color-ink-muted)]">
                  Physician co-signature required
                </p>
              )}
            </div>
          </section>
        )}
      </div>
    </div>
  )
}
