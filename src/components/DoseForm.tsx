import { useRef, useState, type FormEvent } from 'react'
import { FORM_LABEL } from '../catalog.ts'
import { formatMg, fromLocalInput, nowIso, parseMg, toLocalInput } from '../format.ts'
import type { Dose, DoseDraft, Form } from '../types.ts'
import { FORMS } from '../types.ts'
import { ChoiceField } from './ChoiceField.tsx'

type FieldErrors = {
  productName?: string
  thcMg?: string
  cbdMg?: string
  takenAt?: string
}

type DoseFormProps = {
  knownProducts: string[]
  submitLabel: string
  initial?: Dose
  onSave: (draft: DoseDraft) => void
  onCancel: () => void
}

const fieldIds: Record<keyof FieldErrors, string> = {
  productName: 'product-name',
  thcMg: 'thc-mg',
  cbdMg: 'cbd-mg',
  takenAt: 'taken-at',
}

export function DoseForm({ knownProducts, submitLabel, initial, onSave, onCancel }: DoseFormProps) {
  const [productName, setProductName] = useState(initial?.productName ?? '')
  const [form, setForm] = useState<Form>(initial?.form ?? 'edible')
  const [thcText, setThcText] = useState(initial ? formatMg(initial.thcMg) : '')
  const [cbdText, setCbdText] = useState(initial ? formatMg(initial.cbdMg) : '')
  const [takenAtText, setTakenAtText] = useState(() => toLocalInput(initial?.takenAt ?? nowIso()))
  const [errors, setErrors] = useState<FieldErrors>({})
  const saving = useRef(false)
  const thcPreview = parseMg(thcText)

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (saving.current) return
    const nextErrors: FieldErrors = {}
    const name = productName.trim()
    if (!name) nextErrors.productName = 'Enter a product name.'
    else if (name.length > 80) nextErrors.productName = 'Keep the name to 80 characters.'

    const thcMg = parseMg(thcText)
    if (thcMg === null || thcMg > 1000) nextErrors.thcMg = 'Enter a THC amount from 0 to 1000.'
    const cbdMg = parseMg(cbdText)
    if (cbdMg === null || cbdMg > 1000) nextErrors.cbdMg = 'Enter a CBD amount from 0 to 1000.'
    const takenAt = fromLocalInput(takenAtText)
    if (!takenAt) nextErrors.takenAt = 'Enter the time you took it.'

    const firstInvalid = (Object.keys(fieldIds) as (keyof FieldErrors)[]).find((key) => nextErrors[key])
    if (firstInvalid || thcMg === null || cbdMg === null || !takenAt) {
      setErrors(nextErrors)
      if (firstInvalid) document.getElementById(fieldIds[firstInvalid])?.focus()
      return
    }

    saving.current = true
    onSave({ productName: name, form, thcMg, cbdMg, takenAt })
  }

  return (
    <form className="form panel" onSubmit={onSubmit} noValidate>
      {initial?.sample ? <p className="notice">This dose is part of the labeled sample log.</p> : null}
      <div className="field">
        <label htmlFor="product-name">Product name</label>
        <input
          id="product-name"
          name="microstoner-product"
          value={productName}
          onChange={(event) => setProductName(event.target.value)}
          list="known-products"
          maxLength={80}
          autoCapitalize="words"
          autoComplete="off"
          aria-invalid={errors.productName ? true : undefined}
          aria-describedby={errors.productName ? 'product-name-error product-name-hint' : 'product-name-hint'}
        />
        <datalist id="known-products">
          {knownProducts.map((name) => (
            <option key={name} value={name} />
          ))}
        </datalist>
        <p id="product-name-hint" className="hint">
          The name you use for this product. Doses that share it are grouped in Compare.
        </p>
        {errors.productName ? (
          <p id="product-name-error" className="field-error">
            {errors.productName}
          </p>
        ) : null}
      </div>

      <ChoiceField
        legend="Form"
        name="dose-form"
        value={form}
        onChange={setForm}
        options={FORMS.map((item) => ({ value: item, label: FORM_LABEL[item] }))}
      />

      <div className="mg-grid">
        <div className="field">
          <label htmlFor="thc-mg">THC (mg)</label>
          <input
            id="thc-mg"
            inputMode="decimal"
            autoComplete="off"
            placeholder="2.5"
            value={thcText}
            onChange={(event) => setThcText(event.target.value)}
            aria-invalid={errors.thcMg ? true : undefined}
            aria-describedby={errors.thcMg ? 'mg-hint thc-error' : 'mg-hint'}
          />
          {errors.thcMg ? (
            <p id="thc-error" className="field-error">
              {errors.thcMg}
            </p>
          ) : null}
        </div>
        <div className="field">
          <label htmlFor="cbd-mg">CBD (mg)</label>
          <input
            id="cbd-mg"
            inputMode="decimal"
            autoComplete="off"
            placeholder="0"
            value={cbdText}
            onChange={(event) => setCbdText(event.target.value)}
            aria-invalid={errors.cbdMg ? true : undefined}
            aria-describedby={errors.cbdMg ? 'mg-hint cbd-error' : 'mg-hint'}
          />
          {errors.cbdMg ? (
            <p id="cbd-error" className="field-error">
              {errors.cbdMg}
            </p>
          ) : null}
        </div>
      </div>
      <p id="mg-hint" className="hint">
        Enter milligrams as best you know them, including for flower or vape. The log stores what you type and does
        not estimate a dose.
      </p>
      {thcPreview !== null && thcPreview > 10 ? (
        <p className="notice">
          Amounts under about 5 mg are what many people mean by a microdose. This field will still save a larger
          number.
        </p>
      ) : null}

      <div className="field">
        <label htmlFor="taken-at">Time taken</label>
        <input
          id="taken-at"
          type="datetime-local"
          value={takenAtText}
          onChange={(event) => setTakenAtText(event.target.value)}
          aria-invalid={errors.takenAt ? true : undefined}
          aria-describedby={errors.takenAt ? 'taken-at-error' : undefined}
        />
        {errors.takenAt ? (
          <p id="taken-at-error" className="field-error">
            {errors.takenAt}
          </p>
        ) : null}
      </div>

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
