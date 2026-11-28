import { EFFECT_KEYS, FORMS, type EffectKey, type Form } from './types.ts'

export type Tone = 'steady' | 'discomfort' | 'energy'

export type EffectMeta = {
  key: EffectKey
  label: string
  low: string
  high: string
  meaning: string
  tone: Tone
}

const DETAILS = {
  mood: {
    label: 'Mood',
    low: 'Low',
    high: 'Great',
    meaning: 'Higher means you felt better.',
    tone: 'steady',
  },
  focus: {
    label: 'Focus',
    low: 'Scattered',
    high: 'Locked in',
    meaning: 'Higher means more focus.',
    tone: 'steady',
  },
  anxiety: {
    label: 'Anxiety',
    low: 'Calm',
    high: 'Very anxious',
    meaning: 'Higher means more anxiety, not a better result.',
    tone: 'discomfort',
  },
  pain: {
    label: 'Pain',
    low: 'None',
    high: 'Severe',
    meaning: 'Higher means more pain, not a better result.',
    tone: 'discomfort',
  },
  sleep: {
    label: 'Sleep',
    low: 'Poor',
    high: 'Restful',
    meaning: 'Higher means more restful sleep.',
    tone: 'steady',
  },
  energy: {
    label: 'Energy',
    low: 'Drained',
    high: 'Wired',
    meaning: 'Higher means more energy, which is not always the goal.',
    tone: 'energy',
  },
} as const satisfies Record<
  EffectKey,
  {
    label: string
    low: string
    high: string
    meaning: string
    tone: Tone
  }
>

export const EFFECTS: readonly EffectMeta[] = EFFECT_KEYS.map((key) => ({
  key,
  ...DETAILS[key],
}))

export const FORM_LABEL: Record<Form, string> = {
  edible: 'Edible',
  tincture: 'Tincture',
  vape: 'Vape',
  flower: 'Flower',
}

export function isForm(value: unknown): value is Form {
  return FORMS.some((form) => form === value)
}
