import { EFFECTS, FORM_LABEL } from './catalog.ts'
import { dayGroupLabel, dayKey, formatScore } from './format.ts'
import type { Dose, EffectKey, Form } from './types.ts'

export type CompareSort = 'thc' | 'newest'

export type EffectSummary = {
  key: EffectKey
  avg: number | null
  min: number | null
  max: number | null
  count: number
}

export function summarizeDose(dose: Dose): EffectSummary[] {
  return EFFECTS.map((effect) => {
    const values = dose.checkIns
      .map((checkIn) => checkIn.ratings[effect.key])
      .filter((value): value is number => value !== undefined)
    if (values.length === 0) {
      return { key: effect.key, avg: null, min: null, max: null, count: 0 }
    }
    const sum = values.reduce((total, value) => total + value, 0)
    return {
      key: effect.key,
      avg: sum / values.length,
      min: Math.min(...values),
      max: Math.max(...values),
      count: values.length,
    }
  })
}

export function summaryCaption(summary: EffectSummary): string {
  if (summary.count === 0 || summary.min === null || summary.max === null) return 'Not rated'
  if (summary.count === 1) return '1 rating'
  if (summary.min === summary.max) return `${summary.count} ratings`
  return `${summary.count} ratings · range ${formatScore(summary.min)}–${formatScore(summary.max)}`
}

export function groupForCompare(
  doses: Dose[],
  product: string,
  form: Form | 'all',
  sort: CompareSort,
): { key: string; title: string; doses: Dose[] }[] {
  const filtered = doses.filter(
    (dose) => (product === 'all' || dose.productName === product) && (form === 'all' || dose.form === form),
  )
  const groups = new Map<string, Dose[]>()
  for (const dose of filtered) {
    const key = `${dose.productName}\u0000${dose.form}`
    const list = groups.get(key)
    if (list) list.push(dose)
    else groups.set(key, [dose])
  }
  const result = [...groups.entries()].flatMap(([key, list]) => {
    const sorted = [...list].sort((a, b) =>
      sort === 'thc'
        ? a.thcMg - b.thcMg || Date.parse(a.takenAt) - Date.parse(b.takenAt)
        : Date.parse(b.takenAt) - Date.parse(a.takenAt),
    )
    const first = sorted[0]
    if (!first) return []
    return [{ key, title: `${first.productName} · ${FORM_LABEL[first.form]}`, doses: sorted }]
  })
  result.sort((a, b) => a.title.localeCompare(b.title))
  return result
}

export function groupByDay(doses: Dose[]): { key: string; label: string; doses: Dose[] }[] {
  const sorted = [...doses].sort((a, b) => Date.parse(b.takenAt) - Date.parse(a.takenAt))
  const groups: { key: string; label: string; doses: Dose[] }[] = []
  for (const dose of sorted) {
    const key = dayKey(dose.takenAt)
    const last = groups.at(-1)
    if (last && last.key === key) last.doses.push(dose)
    else groups.push({ key, label: dayGroupLabel(dose.takenAt), doses: [dose] })
  }
  return groups
}
