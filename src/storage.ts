import { isForm } from './catalog.ts'
import { EFFECT_KEYS, type CheckIn, type Dose, type Ratings } from './types.ts'

export const STORAGE_KEY = 'microstoner.doses.v1'

export function storageAvailable(): boolean {
  try {
    const probe = 'microstoner.probe'
    localStorage.setItem(probe, '1')
    localStorage.removeItem(probe)
    return true
  } catch {
    return false
  }
}

export function loadDoses(): Dose[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.flatMap((item) => {
      const dose = normalizeDose(item)
      return dose ? [dose] : []
    })
  } catch {
    return []
  }
}

export function saveDoses(doses: Dose[]): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(doses))
    return true
  } catch {
    return false
  }
}

function normalizeDose(value: unknown): Dose | null {
  if (!value || typeof value !== 'object') return null
  const record = value as Record<string, unknown>
  if (typeof record.id !== 'string' || record.id.length === 0) return null
  if (typeof record.productName !== 'string') return null
  const productName = record.productName.trim().slice(0, 500)
  if (!productName) return null
  if (!isForm(record.form)) return null
  const thcMg = readMg(record.thcMg)
  const cbdMg = readMg(record.cbdMg)
  if (thcMg === null || cbdMg === null) return null
  if (typeof record.takenAt !== 'string' || Number.isNaN(Date.parse(record.takenAt))) return null
  if (!Array.isArray(record.checkIns)) return null
  const checkIns = record.checkIns.flatMap((item) => {
    const checkIn = normalizeCheckIn(item)
    return checkIn ? [checkIn] : []
  })
  const dose: Dose = {
    id: record.id,
    productName,
    form: record.form,
    thcMg,
    cbdMg,
    takenAt: new Date(record.takenAt).toISOString(),
    checkIns,
  }
  if (record.sample === true) dose.sample = true
  return dose
}

function normalizeCheckIn(value: unknown): CheckIn | null {
  if (!value || typeof value !== 'object') return null
  const record = value as Record<string, unknown>
  if (typeof record.id !== 'string' || record.id.length === 0) return null
  if (typeof record.at !== 'string' || Number.isNaN(Date.parse(record.at))) return null
  if (record.notes !== undefined && typeof record.notes !== 'string') return null
  if (!record.ratings || typeof record.ratings !== 'object' || Array.isArray(record.ratings)) return null
  const ratings: Ratings = {}
  const rawRatings = record.ratings as Record<string, unknown>
  for (const key of EFFECT_KEYS) {
    const rating = readRating(rawRatings[key])
    if (rating !== undefined) ratings[key] = rating
  }
  return {
    id: record.id,
    at: new Date(record.at).toISOString(),
    ratings,
    notes: typeof record.notes === 'string' ? record.notes.slice(0, 2000) : '',
  }
}

function readMg(value: unknown): number | null {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0 || value > 1000) return null
  return Math.round(value * 100) / 100
}

function readRating(value: unknown): number | undefined {
  if (value === undefined) return undefined
  if (typeof value !== 'number' || !Number.isFinite(value)) return undefined
  const rounded = Math.round(value)
  if (rounded < 0 || rounded > 10) return undefined
  return rounded
}

export function knownProductNames(doses: Dose[]): string[] {
  return [...new Set(doses.map((dose) => dose.productName))].sort((a, b) => a.localeCompare(b))
}
