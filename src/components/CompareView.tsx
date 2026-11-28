import { useState } from 'react'
import { EFFECTS, FORM_LABEL, isForm } from '../catalog.ts'
import { formatDateTime, formatMg, formatScore, plural } from '../format.ts'
import { doseHref } from '../routing.ts'
import { knownProductNames } from '../storage.ts'
import { groupForCompare, summarizeDose, summaryCaption, type CompareSort } from '../stats.ts'
import type { Dose, Form } from '../types.ts'
import { FORMS } from '../types.ts'
import { useFocusHeading } from '../useFocusHeading.ts'
import { ChoiceField } from './ChoiceField.tsx'
import { EmptyMark } from './icons.tsx'

const FILTER_KEY = 'microstoner.compareFilters.v1'

type Filters = {
  product: string
  form: Form | 'all'
  sort: CompareSort
}

type CompareViewProps = {
  doses: Dose[]
}

const formOptions: { value: Form | 'all'; label: string }[] = [
  { value: 'all', label: 'All forms' },
  ...FORMS.map((form) => ({ value: form, label: FORM_LABEL[form] })),
]

const sortOptions: { value: CompareSort; label: string }[] = [
  { value: 'thc', label: 'Smallest THC' },
  { value: 'newest', label: 'Newest' },
]

export function CompareView({ doses }: CompareViewProps) {
  const headingRef = useFocusHeading<HTMLHeadingElement>()
  const [filters, setFilters] = useState<Filters>(loadFilters)
  const names = knownProductNames(doses)
  const product = filters.product !== 'all' && names.includes(filters.product) ? filters.product : 'all'
  const groups = groupForCompare(doses, product, filters.form, filters.sort)
  const visible = groups.flatMap((group) => group.doses)
  const noCheckIns = visible.length > 0 && visible.every((dose) => dose.checkIns.length === 0)

  function update(patch: Partial<Filters>) {
    const next: Filters = { ...filters, ...patch, product: patch.product ?? product }
    if (next.product !== 'all' && !names.includes(next.product)) next.product = 'all'
    setFilters(next)
    try {
      sessionStorage.setItem(FILTER_KEY, JSON.stringify(next))
    } catch {
      // Filters still apply for this visit when storage is blocked.
    }
  }

  return (
    <section className="stack-lg">
      <div className="page-header">
        <h1 tabIndex={-1} ref={headingRef}>
          Compare
        </h1>
        <p className="lede">
          Each card is one dose: your ratings next to the milligrams you typed. Averages skip blank scales, and this
          page does not name a minimum effective dose.
        </p>
      </div>

      {doses.length === 0 ? (
        <div className="empty panel">
          <EmptyMark />
          <h2>Nothing to compare yet</h2>
          <p>Log a dose and at least one check-in. Your ratings will show up beside the milligrams.</p>
          <a className="button" href="#/new">
            Log a dose
          </a>
        </div>
      ) : (
        <>
          <div className="panel stack">
            <div className="field">
              <label htmlFor="compare-product">Product</label>
              <select
                id="compare-product"
                value={product}
                onChange={(event) => update({ product: event.target.value })}
              >
                <option value="all">All products</option>
                {names.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </div>
            <ChoiceField
              legend="Form"
              name="compare-form"
              value={filters.form}
              options={formOptions}
              onChange={(form) => update({ form })}
            />
            <ChoiceField
              legend="Order"
              name="compare-sort"
              value={filters.sort}
              options={sortOptions}
              onChange={(sort) => update({ sort })}
              hint={
                filters.sort === 'thc'
                  ? 'Within each product, smallest THC amount first.'
                  : 'Within each product, newest dose first.'
              }
            />
          </div>

          <ul className="legend">
            <li>
              <span className="swatch swatch-steady" aria-hidden="true" />
              Mood, focus, and sleep. Higher means more of that.
            </li>
            <li>
              <span className="swatch swatch-discomfort" aria-hidden="true" />
              Anxiety and pain. Higher means more discomfort.
            </li>
            <li>
              <span className="swatch swatch-energy" aria-hidden="true" />
              Energy. Higher means more energy, which you may or may not want.
            </li>
          </ul>

          {visible.length === 0 ? <p className="panel empty-inline">No doses match this filter.</p> : null}
          {noCheckIns ? (
            <p className="hint">These doses have no check-ins yet, so there are no ratings to read.</p>
          ) : null}

          {groups.map((group) => (
            <section key={group.key} className="stack" aria-labelledby={`group-${slug(group.key)}`}>
              <h2 id={`group-${slug(group.key)}`} className="day-label">
                {group.title}
                <span className="meta"> {plural(group.doses.length, 'dose')}</span>
              </h2>
              {group.doses.map((dose) => (
                <CompareCard key={dose.id} dose={dose} />
              ))}
            </section>
          ))}
        </>
      )}
    </section>
  )
}

function CompareCard({ dose }: { dose: Dose }) {
  const summaries = summarizeDose(dose)
  return (
    <article className="panel compare-card">
      <div className="compare-size">
        <p className="card-kicker">
          {dose.sample ? <span className="badge">Sample</span> : null}
          <span className="pill">{FORM_LABEL[dose.form]}</span>
        </p>
        <p className="dose-size">
          <span className="dose-size-num">{formatMg(dose.thcMg)}</span>
          <span className="dose-size-unit">mg THC</span>
        </p>
        <p className="meta">{formatMg(dose.cbdMg)} mg CBD</p>
        <p className="meta">{formatDateTime(dose.takenAt)}</p>
        <p className="meta">
          {dose.checkIns.length === 0 ? 'No check-ins yet' : plural(dose.checkIns.length, 'check-in')}
        </p>
      </div>
      <div className="meters">
        {summaries.map((summary) => {
          const effect = EFFECTS.find((item) => item.key === summary.key)
          if (!effect) return null
          const width = summary.avg === null ? 0 : Math.max(0, Math.min(10, summary.avg)) * 10
          return (
            <div key={summary.key} className="meter">
              <div className="meter-name">
                <span className="meter-label">{effect.label}</span>
                <span className="meter-range">
                  {effect.low} to {effect.high}
                </span>
              </div>
              <p className="meter-value">
                {summary.avg === null ? (
                  <span aria-hidden="true">—</span>
                ) : (
                  <>
                    {formatScore(summary.avg)}
                    <span className="sr-only"> out of 10</span>
                  </>
                )}
              </p>
              <div className="meter-track" aria-hidden="true">
                {summary.avg !== null ? (
                  <div className={`meter-fill fill-${effect.tone}`} style={{ width: `${width}%` }} />
                ) : null}
              </div>
              <p className="meter-meta">{summaryCaption(summary)}</p>
            </div>
          )
        })}
      </div>
      <a className="text-link" href={doseHref(dose.id, 'compare')}>
        Open timeline
      </a>
    </article>
  )
}

function loadFilters(): Filters {
  const fallback: Filters = { product: 'all', form: 'all', sort: 'thc' }
  try {
    const raw = sessionStorage.getItem(FILTER_KEY)
    if (!raw) return fallback
    const parsed: unknown = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return fallback
    const record = parsed as Record<string, unknown>
    return {
      product: typeof record.product === 'string' ? record.product : 'all',
      form: readForm(record.form),
      sort: record.sort === 'newest' ? 'newest' : 'thc',
    }
  } catch {
    return fallback
  }
}

function readForm(value: unknown): Form | 'all' {
  if (value === 'all') return 'all'
  if (isForm(value)) return value
  return 'all'
}

function slug(value: string): string {
  return encodeURIComponent(value).replace(/%/g, '_')
}
