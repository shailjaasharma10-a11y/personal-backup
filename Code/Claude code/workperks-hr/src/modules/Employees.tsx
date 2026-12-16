import { useEffect, useMemo, useState } from 'react'
import {
  ApiErrorState, Card, CardHead, Column, DataTable, Dialog, Empty, Field, GapBanner,
  Icon, Loading, PageHeader, Select, StatusChip, useAsync, useToast,
} from '../components/ui'
import {
  ApiFailure, getBands, getDepartments, getEmployee, getImportBatch,
  importEmployees, listEmployees, patchEmployee,
} from '../mock/api'
import type { Employee, EmployeeDetail, EmployeeStatus, ImportBatch } from '../types'
import { initials, num, shortDate } from '../lib/format'
import { useSession } from '../session'

const STATUS_TONE: Record<EmployeeStatus, 'success' | 'warning' | 'neutral'> = {
  active: 'success',
  on_leave: 'warning',
  exited: 'neutral',
}

export function Employees() {
  const { can } = useSession()
  const toast = useToast()

  const [q, setQ] = useState('')
  const [dept, setDept] = useState('')
  const [band, setBand] = useState('')
  const [status, setStatus] = useState('')
  const [selected, setSelected] = useState<string | null>(null)
  const [importOpen, setImportOpen] = useState(false)

  const departments = getDepartments()
  const bands = getBands()

  // Debounce the roster query so typing does not fire a request per keystroke.
  const [debouncedQ, setDebouncedQ] = useState('')
  useEffect(() => {
    const t = setTimeout(() => setDebouncedQ(q), 250)
    return () => clearTimeout(t)
  }, [q])

  const roster = useAsync(
    () => listEmployees({
      q: debouncedQ || undefined,
      department_id: dept || undefined,
      band_id: band || undefined,
      status: (status as EmployeeStatus) || undefined,
      limit: 50,
    }),
    [debouncedQ, dept, band, status],
  )

  const unmapped = useMemo(
    () => (roster.data?.data ?? []).filter((e) => e.band === null).length,
    [roster.data],
  )

  const cols: Column<Employee>[] = [
    {
      key: 'name',
      header: 'Employee',
      render: (e) => (
        <div className="row" style={{ gap: 12 }}>
          <div className="avatar">{initials(e.name)}</div>
          <div style={{ minWidth: 0 }}>
            <div className="t-body-m">{e.name}</div>
            <div className="t-body-s dim">{e.email}</div>
          </div>
        </div>
      ),
    },
    {
      key: 'hrms',
      header: 'HRMS id',
      render: (e) => <span className="endpoint">{e.hrms_employee_id}</span>,
    },
    {
      key: 'grade',
      header: 'Grade → band',
      render: (e) => (
        <div className="row" style={{ gap: 8 }}>
          <span className="dim num">{e.grade}</span>
          <Icon name="arrow_right_alt" size={16} />
          {e.band
            ? <StatusChip tone="primary">{e.band.code}</StatusChip>
            : <StatusChip tone="error" dot>unmapped</StatusChip>}
        </div>
      ),
    },
    {
      key: 'dept',
      header: 'Department',
      render: (e) => departments.find((d) => d.id === e.department_id)?.name ?? '—',
    },
    {
      key: 'status',
      header: 'Status',
      render: (e) => <StatusChip tone={STATUS_TONE[e.status]} dot>{e.status.replace('_', ' ')}</StatusChip>,
    },
  ]

  return (
    <>
      <PageHeader
        title="Employees"
        subtitle="Synced from the HRMS, never authored here. hrms_employee_id is the upsert key; a leaver becomes exited rather than deleted so ledger and grant history keep a valid employee to point at."
        endpoints={[
          'GET /api/employees',
          'GET /api/employees/:id',
          'PATCH /api/employees/:id',
          'POST /api/employees/import',
        ]}
        actions={
          can('hr.config.write') ? (
            <md-filled-button onClick={() => setImportOpen(true)}>
              <md-icon slot="icon">upload_file</md-icon>
              Import roster
            </md-filled-button>
          ) : undefined
        }
      />

      <div className="stack">
        <GapBanner title="This screen is not in the artifact">
          The frontend artifact has no employee module, yet five documented endpoints sit behind
          this roster and nothing downstream — flexi allocations, reward rules, approval chains —
          resolves without it. Built here from the API reference alone.
        </GapBanner>

        <Card>
          <div className="row wrap" style={{ gap: 12, marginBottom: 16 }}>
            <div style={{ flex: '1 1 260px', minWidth: 220 }}>
              <Field label="Search name, email or HRMS id" value={q} onChange={setQ} />
            </div>
            <div style={{ width: 190 }}>
              <Select
                label="Department" value={dept} onChange={setDept}
                options={[{ value: '', label: 'All departments' },
                  ...departments.map((d) => ({ value: d.id, label: d.name }))]}
              />
            </div>
            <div style={{ width: 160 }}>
              <Select
                label="Band" value={band} onChange={setBand}
                options={[{ value: '', label: 'All bands' },
                  ...bands.map((b) => ({ value: b.id, label: `${b.code} · ${b.label}` }))]}
              />
            </div>
            <div style={{ width: 160 }}>
              <Select
                label="Status" value={status} onChange={setStatus}
                options={[
                  { value: '', label: 'All statuses' },
                  { value: 'active', label: 'Active' },
                  { value: 'on_leave', label: 'On leave' },
                  { value: 'exited', label: 'Exited' },
                ]}
              />
            </div>
          </div>

          {unmapped > 0 && (
            <div className="row" style={{ marginBottom: 12, gap: 8 }}>
              <StatusChip tone="error" dot>
                {unmapped} on this page have a grade the band ladder does not recognise
              </StatusChip>
              <span className="t-body-s dim">They fall outside band-scoped allocations until mapped.</span>
            </div>
          )}

          {roster.loading && <Loading label="Loading roster" />}
          {roster.error && <ApiErrorState error={roster.error} />}
          {roster.data && (
            <>
              <DataTable
                columns={cols}
                rows={roster.data.data}
                rowKey={(e) => e.id}
                onRowClick={(e) => setSelected(e.id)}
              />
              <div className="row" style={{ marginTop: 14 }}>
                <span className="t-body-s dim">
                  Showing {num(roster.data.data.length)} of {num(roster.data.total)} ·
                  cursor-paged because offsets drift when rows are inserted mid-scroll
                </span>
                <div className="spacer" />
                <md-text-button {...(roster.data.has_more ? {} : { disabled: true })}>
                  Next page
                  <md-icon slot="icon">chevron_right</md-icon>
                </md-text-button>
              </div>
            </>
          )}
        </Card>
      </div>

      {selected && (
        <EmployeeDrawer
          id={selected}
          onClose={() => setSelected(null)}
          onSaved={() => { toast('Local override applied'); roster.reload() }}
        />
      )}

      <ImportDialog
        open={importOpen}
        onClose={() => setImportOpen(false)}
        onDone={() => roster.reload()}
      />
    </>
  )
}

/* ---------------------------------------------------------------------------
   Employee detail — the manager chain preview doubles as approval routing
   --------------------------------------------------------------------------- */

function EmployeeDrawer({ id, onClose, onSaved }: {
  id: string; onClose: () => void; onSaved: () => void
}) {
  const { can } = useSession()
  const toast = useToast()
  const detail = useAsync<EmployeeDetail>(() => getEmployee(id), [id])
  const [bandId, setBandId] = useState('')
  const [status, setStatus] = useState<EmployeeStatus>('active')
  const [saving, setSaving] = useState(false)
  const bands = getBands()
  const departments = getDepartments()

  useEffect(() => {
    if (detail.data) {
      setBandId(detail.data.band?.id ?? '')
      setStatus(detail.data.status)
    }
  }, [detail.data])

  const save = async () => {
    setSaving(true)
    try {
      await patchEmployee(id, { band_id: bandId || null, status })
      onSaved()
      onClose()
    } catch (e) {
      toast(e instanceof ApiFailure ? e.body.message : 'Save failed', 'error')
    } finally {
      setSaving(false)
    }
  }

  const e = detail.data

  return (
    <Dialog
      open
      onClose={onClose}
      title={e?.name ?? 'Employee'}
      width={640}
      actions={
        <>
          <md-text-button onClick={onClose}>Cancel</md-text-button>
          {can('hr.config.write') && (
            <md-filled-button onClick={save} {...(saving ? { disabled: true } : {})}>
              {saving ? 'Saving…' : 'Apply override'}
            </md-filled-button>
          )}
        </>
      }
    >
      {detail.loading && <Loading />}
      {detail.error && <ApiErrorState error={detail.error} />}
      {e && (
        <div className="stack">
          <div className="grid c2">
            <ReadOnly label="HRMS id" value={e.hrms_employee_id} />
            <ReadOnly label="WorkPerks id" value={e.id} />
            <ReadOnly label="Email" value={e.email} />
            <ReadOnly label="Raw HRMS grade" value={e.grade} hint="Verbatim from the HRMS. Never interpreted directly." />
            <ReadOnly label="Business unit" value={e.bu ?? '—'} />
            <ReadOnly label="Department" value={departments.find((d) => d.id === e.department_id)?.name ?? '—'} />
          </div>

          <md-divider />

          <div>
            <p className="t-title-s" style={{ marginBottom: 4 }}>Local overrides</p>
            <p className="t-body-s dim" style={{ marginBottom: 14 }}>
              The HRMS wins on the next sync for every field it carries. Only <code>band_id</code> survives,
              because the HRMS supplies <code>grade</code>, not a ladder position.
            </p>
            <div className="grid c2">
              <Select
                label="Band mapping" value={bandId} onChange={setBandId}
                options={[{ value: '', label: 'Unmapped' },
                  ...bands.map((b) => ({ value: b.id, label: `${b.code} · ${b.label} (rank ${b.rank})` }))]}
              />
              <Select
                label="Status" value={status} onChange={(v) => setStatus(v as EmployeeStatus)}
                options={[
                  { value: 'active', label: 'Active' },
                  { value: 'on_leave', label: 'On leave' },
                  { value: 'exited', label: 'Exited' },
                ]}
              />
            </div>
          </div>

          <md-divider />

          <div>
            <p className="t-title-s" style={{ marginBottom: 4 }}>Manager chain</p>
            <p className="t-body-s dim" style={{ marginBottom: 14 }}>
              Approvers resolve by walking this same line upward — this is a preview of whose desk an
              approval lands on.
            </p>
            {e.manager_chain.length === 0 ? (
              <Empty icon="person_off" title="No manager" body="Approval chains naming a role cannot resolve for this employee." />
            ) : (
              <div className="step-rail">
                {e.manager_chain.map((m, i) => (
                  <div className="step" key={m.id}>
                    <div className="marker">
                      <div className="ring">{i + 1}</div>
                      <div className="line" />
                    </div>
                    <div className="content">
                      <div className="t-body-m">{m.name}</div>
                      <div className="t-body-s dim">
                        {m.band ? `${m.band.code} · rank ${m.band.rank}` : 'no band'}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </Dialog>
  )
}

function ReadOnly({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div>
      <div className="t-label-m dim">{label}</div>
      <div className="t-body-m" style={{ marginTop: 2 }}>{value}</div>
      {hint && <div className="t-body-s dim" style={{ marginTop: 2 }}>{hint}</div>}
    </div>
  )
}

/* ---------------------------------------------------------------------------
   Import — 202 + poll, with per-row errors listed individually
   --------------------------------------------------------------------------- */

function ImportDialog({ open, onClose, onDone }: {
  open: boolean; onClose: () => void; onDone: () => void
}) {
  const toast = useToast()
  const [rows, setRows] = useState('412')
  const [batch, setBatch] = useState<ImportBatch | null>(null)
  const [batchId, setBatchId] = useState<string | null>(null)

  // Poll until the batch reaches a terminal state.
  useEffect(() => {
    if (!batchId) return
    const timer = setInterval(async () => {
      const b = await getImportBatch(batchId)
      setBatch(b)
      if (b.status === 'completed' || b.status === 'failed') {
        clearInterval(timer)
        onDone()
      }
    }, 600)
    return () => clearInterval(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [batchId])

  const start = async () => {
    try {
      const res = await importEmployees({ rows: Number(rows) })
      setBatchId(res.batch_id)
      toast(`Batch ${res.batch_id} queued`)
    } catch (e) {
      toast(e instanceof ApiFailure ? e.body.message : 'Import failed', 'error')
    }
  }

  const reset = () => { setBatch(null); setBatchId(null); onClose() }
  const done = batch?.status === 'completed'

  return (
    <Dialog
      open={open}
      onClose={reset}
      title="Import roster"
      width={620}
      actions={
        batchId
          ? <md-filled-button onClick={reset} {...(done ? {} : { disabled: true })}>
              {done ? 'Done' : 'Processing…'}
            </md-filled-button>
          : <>
              <md-text-button onClick={reset}>Cancel</md-text-button>
              <md-filled-button onClick={start}>Upload</md-filled-button>
            </>
      }
    >
      {!batchId ? (
        <div className="stack">
          <p className="t-body-m dim">
            Upserts on <code>hrms_employee_id</code>. A row absent from the file is left untouched —
            the importer never deletes. There is no "full sync, remove missing" mode, so a truncated
            export can never mass-exit a company.
          </p>
          <div
            style={{
              border: '2px dashed var(--md-sys-color-outline-variant)',
              borderRadius: 'var(--md-sys-shape-corner-medium)',
              padding: 32, textAlign: 'center',
            }}
          >
            <Icon name="upload_file" size={40} />
            <p className="t-title-s" style={{ marginTop: 8 }}>Drop a CSV, or simulate a batch</p>
            <p className="t-body-s dim" style={{ marginTop: 4 }}>
              UTF-8, max 10 MB. Columns: hrms_employee_id, name, email, grade, bu, team,
              department_code, manager_hrms_employee_id, status
            </p>
          </div>
          <Field label="Rows in this batch" value={rows} onChange={setRows} type="number" />
        </div>
      ) : (
        <div className="stack">
          <div className="row">
            <StatusChip tone={done ? 'success' : 'primary'} dot>{batch?.status ?? 'queued'}</StatusChip>
            <div className="spacer" />
            <span className="t-body-s dim num">
              {num(batch?.processed ?? 0)} / {num(batch?.total ?? 0)} rows
            </span>
          </div>
          <md-linear-progress
            {...(batch && batch.total
              ? { value: batch.processed / batch.total }
              : { indeterminate: true })}
          />
          <div className="grid c3">
            <Metricish label="Created" value={num(batch?.created ?? 0)} tone="success" />
            <Metricish label="Updated" value={num(batch?.updated ?? 0)} tone="primary" />
            <Metricish label="Rejected" value={num(batch?.errors.length ?? 0)} tone="error" />
          </div>
          {batch && batch.errors.length > 0 && (
            <Card variant="filled">
              <p className="t-title-s" style={{ marginBottom: 10 }}>
                Row errors — rejected rows are skipped, the rest of the batch still lands
              </p>
              <div className="stack tight">
                {batch.errors.map((err) => (
                  <div key={err.row} className="row" style={{ gap: 10 }}>
                    <StatusChip tone="error">row {err.row}</StatusChip>
                    <span className="t-body-s dim num">{err.hrms_employee_id ?? '—'}</span>
                    <span className="t-body-s">{err.problem}</span>
                  </div>
                ))}
              </div>
            </Card>
          )}
          {done && (
            <p className="t-body-s dim">
              Finished {shortDate(batch?.finished_at)}. Fix the rejected rows in the source file and
              re-upload — re-importing the same keys updates rather than duplicates.
            </p>
          )}
        </div>
      )}
    </Dialog>
  )
}

function Metricish({ label, value, tone }: { label: string; value: string; tone: 'success' | 'primary' | 'error' }) {
  const colors = {
    success: 'var(--wp-success)',
    primary: 'var(--md-sys-color-primary)',
    error: 'var(--md-sys-color-error)',
  }
  return (
    <div>
      <div className="t-label-m dim">{label}</div>
      <div className="t-headline-s num" style={{ color: colors[tone] }}>{value}</div>
    </div>
  )
}
