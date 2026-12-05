import {
  CheckCircle,
  FileArrowUp,
  FolderOpen,
  MagnifyingGlass,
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
  sex: string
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
    sex: 'M',
    unit: 'Internal Medicine',
    allergy: 'Penicillin',
    allergySeverity: 'Anaphylaxis',
    recentDocument: 'St. Jude Discharge Summary.pdf',
    receivedAt: '08:14',
    reviewState: 'allergy_hold',
    pendingItems: 1,
    proposedMedication: 'Amoxicillin-clavulanate 875 mg PO q12h',
    clinicalNote:
      'Held automatically prior to chart entry due to documented cross-reactive beta-lactam anaphylaxis on Page 4.',
  },
  {
    id: 'pat-519204',
    name: 'Clara Morales',
    mrn: '519-204',
    dob: '1981-03-22',
    sex: 'F',
    unit: 'Cardiology Clinic',
    allergy: 'Sulfonamides',
    allergySeverity: 'Maculopapular rash',
    recentDocument: 'Mercy Cardiology Consult.pdf',
    receivedAt: '09:02',
    reviewState: 'needs_review',
    pendingItems: 3,
    proposedMedication: 'Metoprolol succinate 25 mg PO daily',
    clinicalNote:
      'Three medication and diagnosis updates extracted from outside cardiology note awaiting clinician verification.',
  },
  {
    id: 'pat-734119',
    name: 'Evelyn Okafor',
    mrn: '734-119',
    dob: '1949-06-30',
    sex: 'F',
    unit: 'Geriatric Care',
    allergy: 'Cephalexin',
    allergySeverity: 'Urticaria',
    recentDocument: 'Skilled Nursing Transfer Note.pdf',
    receivedAt: '09:47',
    reviewState: 'needs_review',
    pendingItems: 1,
    proposedMedication: 'Apixaban 2.5 mg PO twice daily',
    clinicalNote:
      'Continued anticoagulation dose extracted from transfer summary (Page 1); awaiting attending review.',
  },
  {
    id: 'pat-602881',
    name: 'David Lin',
    mrn: '602-881',
    dob: '1968-11-05',
    sex: 'M',
    unit: 'Outpatient Primary Care',
    allergy: null,
    recentDocument: 'Comprehensive Metabolic Panel.pdf',
    receivedAt: 'Yesterday',
    reviewState: 'verified',
    pendingItems: 0,
    proposedMedication: 'Rosuvastatin 10 mg PO nightly',
    clinicalNote:
      'All structured laboratory values and home medications reconciled and co-signed.',
  },
]

const FILTER_TABS: { id: FilterTab; label: string }[] = [
  { id: 'all', label: 'All charts' },
  { id: 'allergy_hold', label: 'Allergy holds' },
  { id: 'needs_review', label: 'Needs review' },
  { id: 'verified', label: 'Verified' },
]

export const PatientsWorkspacePage = () => {
  const { data: user } = useCurrentUser()
  const [query, setQuery] = useState('')
  const [activeTab, setActiveTab] = useState<FilterTab>('all')
  const [selectedId, setSelectedId] = useState<string>('pat-408912')
  const [actionBanner, setActionBanner] = useState<string | null>(null)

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
    <div className="space-y-6">
      {/* Page Title & Primary Clinical Actions */}
      <div className="flex flex-col justify-between gap-4 border-b border-[var(--color-border)] pb-5 sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-[var(--text-2xl)] font-semibold text-[var(--color-ink)]">
              Patients
            </h1>
            <span className="rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] bg-[var(--color-surface-subtle)] px-2 py-0.5 text-[var(--text-xs)] font-medium text-[var(--color-ink-muted)] tabular-nums">
              {SANDBOX_PATIENTS.length} sample charts (synthetic)
            </span>
          </div>
          <p className="mt-1 text-[var(--text-sm)] text-[var(--color-ink-secondary)]">
            Review patient charts, active drug allergies, and incoming clinical documents.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={!canUploadDocs}
            onClick={() =>
              setActionBanner(
                'Document intake is in sandbox preview mode. Select any patient row below to inspect extracted medications and allergy checks.',
              )
            }
            title={
              canUploadDocs
                ? 'Upload a clinical PDF or referral note'
                : 'Your role has read-only chart access'
            }
            className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-3.5 text-[var(--text-sm)] font-medium text-[var(--color-ink)] shadow-[var(--shadow-control)] transition-colors duration-[var(--duration-fast)] hover:border-[var(--color-ink-secondary)] hover:bg-[var(--color-surface-subtle)] disabled:cursor-not-allowed disabled:opacity-55"
          >
            <UploadSimple size={16} weight="regular" className="shrink-0" />
            <span>Upload document</span>
          </button>

          <button
            id="import-patient-button"
            type="button"
            onClick={() =>
              setActionBanner(
                'Patient record import is disabled in sandbox preview mode. Showing sample inpatient and outpatient charts below.',
              )
            }
            className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-[var(--radius-md)] bg-[var(--color-teal)] px-3.5 text-[var(--text-sm)] font-semibold text-white shadow-[var(--shadow-control)] transition-colors duration-[var(--duration-fast)] hover:bg-[var(--color-teal-hover)] active:bg-[var(--color-teal-active)]"
          >
            <FileArrowUp size={16} weight="regular" className="shrink-0" />
            <span>Import patient record</span>
          </button>
        </div>
      </div>

      {/* Dismissible Inline Workspace Feedback */}
      {actionBanner && (
        <div
          role="status"
          className="sheet-interactive flex items-center justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-4 py-3 text-[var(--text-sm)] text-[var(--color-ink-secondary)]"
        >
          <span>{actionBanner}</span>
          <button
            type="button"
            aria-label="Dismiss message"
            onClick={() => setActionBanner(null)}
            className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-[var(--radius-sm)] text-[var(--color-ink-muted)] hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-ink)]"
          >
            <X size={15} />
          </button>
        </div>
      )}

      {/* Search & Status Filter Toolbar */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-1 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-1">
          {FILTER_TABS.map((tab) => {
            const isSelected = activeTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`h-7 cursor-pointer rounded-[var(--radius-sm)] px-3 text-[var(--text-xs)] font-medium transition-colors duration-[var(--duration-fast)] ${
                  isSelected
                    ? 'bg-[var(--color-surface)] text-[var(--color-ink)] shadow-[var(--shadow-control)]'
                    : 'text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)]'
                }`}
              >
                {tab.label}
              </button>
            )
          })}
        </div>

        <div className="relative w-full sm:w-72">
          <MagnifyingGlass
            size={16}
            className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[var(--color-ink-muted)]"
          />
          <input
            type="search"
            aria-label="Search patients by name, MRN, or document"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, MRN, or document…"
            className="sheet-interactive block h-9 w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-surface)] pr-3 pl-9 text-[var(--text-sm)] text-[var(--color-ink)] placeholder:text-[var(--color-ink-muted)] hover:border-[var(--color-ink-secondary)] focus:border-[var(--color-teal)] focus:outline-none"
          />
        </div>
      </div>

      {/* Ruled Clinical Roster Table */}
      <div className="sheet-interactive overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)]">
        {filteredPatients.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
            <FolderOpen size={28} className="text-[var(--color-ink-muted)]" />
            <h2 className="mt-3 text-[var(--text-base)] font-semibold text-[var(--color-ink)]">
              No matching patient charts
            </h2>
            <p className="mt-1 max-w-md text-[var(--text-sm)] text-[var(--color-ink-secondary)]">
              No patients match your current search or review filter. Reset filters to view all
              active charts or import a new patient record.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('')
                setActiveTab('all')
              }}
              className="mt-4 inline-flex h-8 cursor-pointer items-center rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-3 text-[var(--text-xs)] font-medium text-[var(--color-ink)] hover:border-[var(--color-teal)] hover:text-[var(--color-teal)]"
            >
              Reset search and filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-[var(--text-sm)]">
              <thead>
                <tr className="border-b border-[var(--color-border)] bg-[var(--color-surface-subtle)] text-[var(--text-xs)] font-medium text-[var(--color-ink-muted)]">
                  <th scope="col" className="py-2.5 pr-4 pl-5 font-medium">
                    Patient
                  </th>
                  <th scope="col" className="px-3 py-2.5 font-medium">
                    MRN &amp; DOB
                  </th>
                  <th scope="col" className="px-3 py-2.5 font-medium">
                    Documented allergies
                  </th>
                  <th scope="col" className="hidden px-3 py-2.5 font-medium md:table-cell">
                    Latest document
                  </th>
                  <th scope="col" className="py-2.5 pr-5 pl-3 text-right font-medium">
                    Review status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border)]">
                {filteredPatients.map((patient) => {
                  const isSelected = selectedPatient?.id === patient.id
                  return (
                    <tr
                      key={patient.id}
                      tabIndex={0}
                      aria-selected={isSelected}
                      onClick={() => setSelectedId(patient.id)}
                      onKeyDown={(e) => handleRowKeyDown(e, patient.id)}
                      className={`cursor-pointer transition-colors duration-[var(--duration-fast)] focus-visible:-outline-offset-2 ${
                        isSelected
                          ? 'bg-[var(--color-teal-tint)]/55'
                          : 'hover:bg-[var(--color-canvas)]'
                      }`}
                    >
                      <td className="py-3.5 pr-4 pl-5">
                        <div className="font-semibold text-[var(--color-ink)]">{patient.name}</div>
                        <div className="text-[var(--text-xs)] text-[var(--color-ink-secondary)]">
                          {patient.unit}
                        </div>
                      </td>
                      <td className="px-3 py-3.5 text-[var(--text-xs)] text-[var(--color-ink-secondary)] tabular-nums">
                        <div className="font-medium text-[var(--color-ink)]">MRN {patient.mrn}</div>
                        <div>
                          {patient.dob} ({patient.sex})
                        </div>
                      </td>
                      <td className="px-3 py-3.5">
                        {patient.allergy ? (
                          <span className="inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--color-coral-border)] bg-[var(--color-coral-tint)] px-2 py-0.5 text-[var(--text-xs)] font-medium text-[var(--color-coral)]">
                            <WarningDiamond size={13} weight="fill" className="shrink-0" />
                            <span>
                              {patient.allergy}
                              {patient.allergySeverity ? ` (${patient.allergySeverity})` : ''}
                            </span>
                          </span>
                        ) : (
                          <span className="text-[var(--text-xs)] text-[var(--color-ink-muted)]">
                            No known drug allergies
                          </span>
                        )}
                      </td>
                      <td className="hidden px-3 py-3.5 md:table-cell">
                        <div className="text-[var(--color-ink)]">{patient.recentDocument}</div>
                        <div className="text-[var(--text-xs)] text-[var(--color-ink-muted)] tabular-nums">
                          Received {patient.receivedAt}
                        </div>
                      </td>
                      <td className="py-3.5 pr-5 pl-3 text-right whitespace-nowrap tabular-nums">
                        {patient.reviewState === 'allergy_hold' && (
                          <span className="inline-flex items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--color-coral-border)] bg-[var(--color-coral-tint)] px-2.5 py-0.5 text-[var(--text-xs)] font-semibold whitespace-nowrap text-[var(--color-coral)]">
                            <WarningDiamond size={13} weight="fill" className="shrink-0" />
                            <span>Allergy hold</span>
                          </span>
                        )}
                        {patient.reviewState === 'needs_review' && (
                          <span className="inline-flex items-center rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] bg-[var(--color-surface-subtle)] px-2.5 py-0.5 text-[var(--text-xs)] font-medium whitespace-nowrap text-[var(--color-ink)]">
                            Needs review ({patient.pendingItems})
                          </span>
                        )}
                        {patient.reviewState === 'verified' && (
                          <span className="inline-flex items-center gap-1 rounded-[var(--radius-sm)] bg-[var(--color-teal-tint)] px-2.5 py-0.5 text-[var(--text-xs)] font-medium whitespace-nowrap text-[var(--color-teal-ink)]">
                            <CheckCircle size={13} weight="fill" className="shrink-0" />
                            <span>Verified</span>
                          </span>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Selected Patient Inline Chart Summary Sheet (semantic <dl> register) */}
      {selectedPatient && (
        <section
          aria-label={`Selected chart summary for ${selectedPatient.name}`}
          className="sheet-interactive rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-control)]"
        >
          <div className="flex flex-col justify-between gap-4 border-b border-[var(--color-border)] pb-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-[var(--text-lg)] font-semibold text-[var(--color-ink)]">
                {selectedPatient.name}
              </h2>
              <p className="mt-0.5 text-[var(--text-xs)] text-[var(--color-ink-secondary)] tabular-nums">
                MRN {selectedPatient.mrn} · DOB {selectedPatient.dob} ·{' '}
                {selectedPatient.recentDocument}
              </p>
            </div>

            <div className="flex items-center gap-2">
              {canPrescribe ? (
                <button
                  type="button"
                  onClick={() =>
                    setActionBanner(
                      `Side-by-side document review and medication co-signing for ${selectedPatient.name} is in sandbox preview mode.`,
                    )
                  }
                  className="inline-flex h-8 cursor-pointer items-center rounded-[var(--radius-sm)] bg-[var(--color-teal)] px-3 text-[var(--text-xs)] font-semibold text-white transition-colors duration-[var(--duration-fast)] hover:bg-[var(--color-teal-hover)]"
                >
                  Open medication review
                </button>
              ) : (
                <span className="rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-surface-subtle)] px-2.5 py-1 text-[var(--text-xs)] text-[var(--color-ink-secondary)]">
                  Physician co-signature required for medication orders
                </span>
              )}
            </div>
          </div>

          <dl className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <dt className="text-[var(--text-xs)] font-medium text-[var(--color-ink-muted)]">
                Proposed medication entry
              </dt>
              <dd className="mt-1 text-[var(--text-sm)] font-semibold text-[var(--color-ink)]">
                {selectedPatient.proposedMedication}
              </dd>
            </div>
            <div>
              <dt className="text-[var(--text-xs)] font-medium text-[var(--color-ink-muted)]">
                Safety &amp; reconciliation note
              </dt>
              <dd className="mt-1 text-[var(--text-sm)] text-[var(--color-ink-secondary)]">
                {selectedPatient.clinicalNote}
              </dd>
            </div>
          </dl>
        </section>
      )}
    </div>
  )
}
