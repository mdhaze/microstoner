export const FORMS = ['edible', 'tincture', 'vape', 'flower'] as const

export type Form = (typeof FORMS)[number]

export const EFFECT_KEYS = ['mood', 'focus', 'anxiety', 'pain', 'sleep', 'energy'] as const

export type EffectKey = (typeof EFFECT_KEYS)[number]

export type Ratings = Partial<Record<EffectKey, number>>

export type CheckIn = {
  id: string
  at: string
  ratings: Ratings
  notes: string
}

export type Dose = {
  id: string
  productName: string
  form: Form
  thcMg: number
  cbdMg: number
  takenAt: string
  checkIns: CheckIn[]
  sample?: boolean
}

export type DoseDraft = {
  productName: string
  form: Form
  thcMg: number
  cbdMg: number
  takenAt: string
}

export type CheckInDraft = {
  at: string
  ratings: Ratings
  notes: string
}
