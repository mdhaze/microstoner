import { useEffect, useRef, useState } from 'react'
import { EFFECTS, FORM_LABEL } from '../catalog.ts'
import { formatDateTime, formatMg, formatOffset, formatTime } from '../format.ts'
import type { CheckInDraft, Dose, DoseDraft, Ratings } from '../types.ts'
import { useFocusHeading } from '../useFocusHeading.ts'
import { CheckInForm } from './CheckInForm.tsx'
import { ConfirmDialog } from './ConfirmDialog.tsx'
import { DoseForm } from './DoseForm.tsx'

type Editor =
  | { kind: 'none' }
  | { kind: 'edit-dose' }
  | { kind: 'new-check-in' }
  | { kind: 'edit-check-in'; id: string }

type Confirm = { kind: 'none' } | { kind: 'dose' } | { kind: 'check-in'; id: string }

type DoseDetailProps = {
  dose: Dose | null
  from?: 'compare'
  knownProducts: string[]
  onUpdate: (draft: DoseDraft) => void
  onDelete: () => void
  onAddCheckIn: (draft: CheckInDraft) => string
  onUpdateCheckIn: (id: string, draft: CheckInDraft) => void
  onDeleteCheckIn: (id: string) => void
}

export function DoseDetail({
  dose,
  from,
  knownProducts,
  onUpdate,
  onDelete,
  onAddCheckIn,
  onUpdateCheckIn,
  onDeleteCheckIn,
}: DoseDetailProps) {
  const headingRef = useFocusHeading<HTMLHeadingElement>()
  const focusId = useRef<string | null>(null)
  const [editor, setEditor] = useState<Editor>({ kind: 'none' })
  const [confirm, setConfirm] = useState<Confirm>({ kind: 'none' })
  const backHref = from === 'compare' ? '#/compare' : '#/'
  const backLabel = from === 'compare' ? 'Back to compare' : 'Back to doses'

  useEffect(() => {
    if (editor.kind === 'none') return
    document.getElementById('dose-editor')?.scrollIntoView({ block: 'start' })
  }, [editor])

  useEffect(() => {
    if (!focusId.current) return
    const node = document.getElementById(`check-in-${focusId.current}`)
    if (node instanceof HTMLElement) node.focus()
    focusId.current = null
  }, [dose])

  if (!dose) {
    return (
      <section className="stack-lg">
        <a className="back" href={backHref}>
          {backLabel}
        </a>
        <div className="page-header">
          <h1 tabIndex={-1} ref={headingRef}>
            Dose not on this device
          </h1>
          <p className="lede">It may have been deleted in this browser.</p>
        </div>
        <a className="button" href="#/">
          Back to your doses
        </a>
      </section>
    )
  }

  const checkIns = [...dose.checkIns].sort((a, b) => Date.parse(a.at) - Date.parse(b.at))
  const editingCheckIn =
    editor.kind === 'edit-check-in' ? dose.checkIns.find((checkIn) => checkIn.id === editor.id) : undefined

  return (
    <section className="stack-lg">
      <a className="back" href={backHref}>
        {backLabel}
      </a>
      <div className="page-header">
        <p className="card-kicker">
          {dose.sample ? <span className="badge">Sample</span> : null}
          <span className="pill">{FORM_LABEL[dose.form]}</span>
        </p>
        <h1 tabIndex={-1} ref={headingRef}>
          {dose.productName}
        </h1>
      </div>

      {editor.kind === 'edit-dose' ? (
        <div id="dose-editor" className="anchor">
          <DoseForm
            initial={dose}
            knownProducts={knownProducts}
            submitLabel="Save changes"
            onCancel={() => setEditor({ kind: 'none' })}
            onSave={(draft) => {
              onUpdate(draft)
              setEditor({ kind: 'none' })
            }}
          />
        </div>
      ) : (
        <div className="panel stack">
          <p className="dose-hero">
            <span className="serif">{formatMg(dose.thcMg)} mg</span> THC
            <span className="dot" aria-hidden="true">
              ·
            </span>
            <span className="serif">{formatMg(dose.cbdMg)} mg</span> CBD
          </p>
          <p className="meta">{formatDateTime(dose.takenAt)}</p>
          {editor.kind === 'none' ? (
            <button type="button" className="button button-block" onClick={() => setEditor({ kind: 'new-check-in' })}>
              Log a check-in
            </button>
          ) : null}
          <div className="button-row">
            <button type="button" className="button-secondary" onClick={() => setEditor({ kind: 'edit-dose' })}>
              Edit dose
            </button>
            <button type="button" className="button-danger" onClick={() => setConfirm({ kind: 'dose' })}>
              Delete dose
            </button>
          </div>
        </div>
      )}

      {editor.kind === 'new-check-in' ? (
        <div id="dose-editor" className="anchor">
          <CheckInForm
            doseTakenAt={dose.takenAt}
            submitLabel="Save check-in"
            onCancel={() => setEditor({ kind: 'none' })}
            onSave={(draft) => {
              focusId.current = onAddCheckIn(draft)
              setEditor({ kind: 'none' })
            }}
          />
        </div>
      ) : null}

      {editor.kind === 'edit-check-in' && editingCheckIn ? (
        <div id="dose-editor" className="anchor">
          <CheckInForm
            key={editingCheckIn.id}
            doseTakenAt={dose.takenAt}
            initial={editingCheckIn}
            submitLabel="Save check-in"
            onCancel={() => setEditor({ kind: 'none' })}
            onSave={(draft) => {
              onUpdateCheckIn(editingCheckIn.id, draft)
              focusId.current = editingCheckIn.id
              setEditor({ kind: 'none' })
            }}
          />
        </div>
      ) : null}

      <section className="stack" aria-labelledby="timeline-heading">
        <h2 id="timeline-heading">Timeline</h2>
        <ol className="timeline">
          <li className="timeline-item dose-node">
            <p className="timeline-kicker">Dose</p>
            <p className="timeline-title">{formatDateTime(dose.takenAt)}</p>
            <p>
              {formatMg(dose.thcMg)} mg THC
              <span className="dot" aria-hidden="true">
                {' '}
                ·{' '}
              </span>
              {formatMg(dose.cbdMg)} mg CBD
            </p>
          </li>
          {checkIns.map((checkIn) => (
            <li key={checkIn.id} className="timeline-item">
              <article id={`check-in-${checkIn.id}`} tabIndex={-1} className="check-in">
                <p className="timeline-kicker">{formatOffset(dose.takenAt, checkIn.at)}</p>
                <p className="timeline-title">{formatTime(checkIn.at)}</p>
                <RatingChips ratings={checkIn.ratings} />
                {checkIn.notes ? <p className="note">{checkIn.notes}</p> : null}
                <div className="text-actions">
                  <button
                    type="button"
                    className="button-quiet"
                    onClick={() => setEditor({ kind: 'edit-check-in', id: checkIn.id })}
                  >
                    Edit check-in
                    <span className="sr-only"> at {formatTime(checkIn.at)}</span>
                  </button>
                  <button
                    type="button"
                    className="button-danger"
                    onClick={() => setConfirm({ kind: 'check-in', id: checkIn.id })}
                  >
                    Delete check-in
                    <span className="sr-only"> at {formatTime(checkIn.at)}</span>
                  </button>
                </div>
              </article>
            </li>
          ))}
        </ol>
        {checkIns.length === 0 ? (
          <p className="hint">No check-ins yet. Add one when you notice a change, or whenever you want a snapshot.</p>
        ) : null}
      </section>

      {confirm.kind === 'dose' ? (
        <ConfirmDialog
          title="Delete this dose?"
          body="This removes the dose and its check-ins from this browser."
          confirmLabel="Delete dose"
          onCancel={() => setConfirm({ kind: 'none' })}
          onConfirm={onDelete}
        />
      ) : null}
      {confirm.kind === 'check-in' ? (
        <ConfirmDialog
          title="Delete this check-in?"
          body="This removes that check-in from this browser."
          confirmLabel="Delete check-in"
          onCancel={() => setConfirm({ kind: 'none' })}
          onConfirm={() => {
            onDeleteCheckIn(confirm.id)
            setConfirm({ kind: 'none' })
            if (editor.kind === 'edit-check-in' && editor.id === confirm.id) setEditor({ kind: 'none' })
          }}
        />
      ) : null}
    </section>
  )
}

function RatingChips({ ratings }: { ratings: Ratings }) {
  const rated = EFFECTS.filter((effect) => ratings[effect.key] !== undefined)
  if (rated.length === 0) return <p className="hint">No scale ratings</p>
  return (
    <ul className="chips">
      {rated.map((effect) => (
        <li key={effect.key} className={`chip chip-${effect.tone}`}>
          {effect.label} {ratings[effect.key]}
        </li>
      ))}
    </ul>
  )
}
