import { useState } from 'react'
import { FORM_LABEL } from '../catalog.ts'
import { formatMg, formatTime, plural } from '../format.ts'
import { doseHref } from '../routing.ts'
import { SAMPLE_IDS } from '../sampleData.ts'
import { groupByDay } from '../stats.ts'
import type { Dose } from '../types.ts'
import { useFocusHeading } from '../useFocusHeading.ts'
import { ConfirmDialog } from './ConfirmDialog.tsx'
import { EmptyMark } from './icons.tsx'

type DoseListProps = {
  doses: Dose[]
  sampleCount: number
  onLoadSample: () => 'added' | 'already'
  onRemoveSample: () => void
  onDeleteAll: () => void
}

export function DoseList({ doses, sampleCount, onLoadSample, onRemoveSample, onDeleteAll }: DoseListProps) {
  const headingRef = useFocusHeading<HTMLHeadingElement>()
  const [message, setMessage] = useState<string | null>(null)
  const [confirm, setConfirm] = useState<'sample' | 'all' | null>(null)
  const groups = groupByDay(doses)

  return (
    <section className="stack-lg">
      <div className="page-header">
        <h1 tabIndex={-1} ref={headingRef}>
          Your doses
        </h1>
        <p className="lede">What you took, then the check-ins from the hours after.</p>
      </div>

      {doses.length === 0 ? (
        <div className="empty panel">
          <EmptyMark />
          <h2>Nothing logged on this device yet</h2>
          <p>Log what you took, then check in over the next few hours with how you felt.</p>
          <a className="button" href="#/new">
            Log a dose
          </a>
        </div>
      ) : (
        <>
          <a className="button button-block" href="#/new">
            Log a dose
          </a>
          {groups.map((group) => (
            <section key={group.key} className="stack" aria-labelledby={`day-${group.key}`}>
              <h2 id={`day-${group.key}`} className="day-label">
                {group.label}
              </h2>
              {group.doses.map((dose) => (
                <a key={dose.id} className="dose-card" href={doseHref(dose.id)}>
                  <span className="card-kicker">
                    {dose.sample ? <span className="badge">Sample</span> : null}
                    <span className="pill">{FORM_LABEL[dose.form]}</span>
                  </span>
                  <span className="card-title">{dose.productName}</span>
                  <span className="card-dose">
                    <span className="serif">{formatMg(dose.thcMg)} mg</span> THC
                    <span className="dot" aria-hidden="true">
                      ·
                    </span>
                    <span className="serif">{formatMg(dose.cbdMg)} mg</span> CBD
                  </span>
                  <span className="meta">
                    {formatTime(dose.takenAt)}
                    <span className="dot" aria-hidden="true">
                      ·
                    </span>
                    <span className={dose.checkIns.length === 0 ? 'needs-checkin' : undefined}>
                      {dose.checkIns.length === 0 ? 'No check-ins yet' : plural(dose.checkIns.length, 'check-in')}
                    </span>
                  </span>
                </a>
              ))}
            </section>
          ))}
        </>
      )}

      <section className="panel stack" aria-labelledby="sample-heading">
        <h2 id="sample-heading">Sample log</h2>
        <p className="hint">
          Fictional doses, labeled Sample, so you can try the timeline and the comparison. A new browser starts
          empty.
        </p>
        {message ? <p role="status">{message}</p> : null}
        <div className="button-row">
          {sampleCount < SAMPLE_IDS.length ? (
            <button
              type="button"
              className="button-secondary"
              onClick={() => {
                const result = onLoadSample()
                setMessage(
                  result === 'added'
                    ? 'Sample entries added. They are labeled Sample.'
                    : 'Those sample entries are already in this log.',
                )
              }}
            >
              Load sample log
            </button>
          ) : null}
          {sampleCount > 0 ? (
            <button type="button" className="button-quiet" onClick={() => setConfirm('sample')}>
              Remove sample entries
            </button>
          ) : null}
        </div>
      </section>

      {doses.length > 0 ? (
        <details className="danger-zone">
          <summary>Delete everything on this device</summary>
          <p className="hint">This removes every dose and check-in stored in this browser.</p>
          <button type="button" className="button-danger" onClick={() => setConfirm('all')}>
            Delete all doses
          </button>
        </details>
      ) : null}

      {confirm === 'sample' ? (
        <ConfirmDialog
          title="Remove sample entries?"
          body="This deletes doses marked Sample, including check-ins on them. Doses you created stay."
          confirmLabel="Remove sample entries"
          onCancel={() => setConfirm(null)}
          onConfirm={() => {
            onRemoveSample()
            setMessage('Sample entries removed.')
            setConfirm(null)
          }}
        />
      ) : null}
      {confirm === 'all' ? (
        <ConfirmDialog
          title="Delete every dose on this device?"
          body="This removes the whole log from this browser."
          confirmLabel="Delete all doses"
          onCancel={() => setConfirm(null)}
          onConfirm={() => {
            onDeleteAll()
            setMessage('The log on this device is empty.')
            setConfirm(null)
          }}
        />
      ) : null}
    </section>
  )
}
