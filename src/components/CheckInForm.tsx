import { useRef, useState, type FormEvent } from 'react'
import { EFFECTS } from '../catalog.ts'
import { fromLocalInput, nowIso, toLocalInput } from '../format.ts'
import { EFFECT_KEYS, type CheckIn, type CheckInDraft, type EffectKey, type Ratings } from '../types.ts'
import { ScaleInput } from './ScaleInput.tsx'

type CheckInFormProps = {
  doseTakenAt: string
  submitLabel: string
  initial?: CheckIn
  onSave: (draft: CheckInDraft) => void
  onCancel: () => void
}

export function CheckInForm({ doseTakenAt, submitLabel, initial, onSave, onCancel }: CheckInFormProps) {
  const [atText, setAtText] = useState(() => toLocalInput(initial?.at ?? nowIso()))
  const [ratings, setRatings] = useState<Ratings>({ ...(initial?.ratings ?? {}) })
  const [notes, setNotes] = useState(initial?.notes ?? '')
  const [timeError, setTimeError] = useState<string | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const saving = useRef(false)
  const atIso = fromLocalInput(atText)
  const beforeDose = atIso !== null && Date.parse(atIso) < Date.parse(doseTakenAt)

  function setRating(key: EffectKey, value: number | null) {
    setRatings((current) => {
      const next = { ...current }
      if (value === null) delete next[key]
      else next[key] = value
      return next
    })
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (saving.current) return
    const at = fromLocalInput(atText)
    if (!at) {
      setTimeError('Enter the time for this check-in.')
      document.getElementById('check-in-at')?.focus()
      return
    }
    setTimeError(null)
    const cleaned: Ratings = {}
    for (const key of EFFECT_KEYS) {
      const value = ratings[key]
      if (value !== undefined) cleaned[key] = value
    }
    const trimmedNotes = notes.trim()
    if (Object.keys(cleaned).length === 0 && !trimmedNotes) {
      setFormError('Rate at least one scale, or write a note.')
      return
    }
    setFormError(null)
    saving.current = true
    onSave({ at, ratings: cleaned, notes: trimmedNotes })
  }

  return (
    <form className="form panel" onSubmit={onSubmit} noValidate>
      <h2>{initial ? 'Edit check-in' : 'Log a check-in'}</h2>
      <p className="lede">
        Leave a scale at “not rated” to skip it. Rating one starts at 5, so a new score is not a zero. Move it, or
        clear it.
      </p>
      <div className="field">
        <label htmlFor="check-in-at">Check-in time</label>
        <input
          id="check-in-at"
          type="datetime-local"
          value={atText}
          onChange={(event) => setAtText(event.target.value)}
          aria-invalid={timeError ? true : undefined}
          aria-describedby={timeError ? 'check-in-at-error' : undefined}
        />
        {timeError ? (
          <p id="check-in-at-error" className="field-error">
            {timeError}
          </p>
        ) : null}
        {beforeDose ? (
          <p className="notice">This time is before the dose. The timeline will mark it that way.</p>
        ) : null}
      </div>
      {EFFECTS.map((effect) => (
        <ScaleInput
          key={effect.key}
          effectKey={effect.key}
          value={ratings[effect.key] ?? null}
          onChange={(value) => setRating(effect.key, value)}
        />
      ))}
      <div className="field">
        <label htmlFor="check-in-notes">Notes</label>
        <textarea
          id="check-in-notes"
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          maxLength={2000}
          rows={3}
          placeholder="What did you notice? Optional."
        />
      </div>
      {formError ? (
        <p className="field-error" role="alert">
          {formError}
        </p>
      ) : null}
      <div className="button-row">
        <button type="submit" className="button">
          {submitLabel}
        </button>
        <button type="button" className="button-quiet" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  )
}
