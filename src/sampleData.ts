import type { Dose } from './types.ts'

export const SAMPLE_IDS = [
  'sample-citrus-gummy-1',
  'sample-citrus-gummy-2-5',
  'sample-mint-tincture-1',
] as const

const hour = 3_600_000
const day = 24 * hour

function ago(ms: number): string {
  const date = new Date(Date.now() - ms)
  date.setSeconds(0, 0)
  return date.toISOString()
}

export function buildSampleDoses(): Dose[] {
  const gummyLow = ago(5 * day)
  const gummyHigh = ago(2 * day)
  const tincture = ago(1 * day)
  return [
    {
      id: SAMPLE_IDS[0],
      sample: true,
      productName: 'Sample Citrus Gummy',
      form: 'edible',
      thcMg: 1,
      cbdMg: 0,
      takenAt: gummyLow,
      checkIns: [
        {
          id: `${SAMPLE_IDS[0]}-a`,
          at: ago(5 * day - hour),
          ratings: { mood: 6, focus: 5, anxiety: 3, energy: 5 },
          notes: 'Sample note.',
        },
        {
          id: `${SAMPLE_IDS[0]}-b`,
          at: ago(5 * day - 3 * hour),
          ratings: { mood: 5, focus: 6, anxiety: 4, energy: 4 },
          notes: '',
        },
      ],
    },
    {
      id: SAMPLE_IDS[1],
      sample: true,
      productName: 'Sample Citrus Gummy',
      form: 'edible',
      thcMg: 2.5,
      cbdMg: 0,
      takenAt: gummyHigh,
      checkIns: [
        {
          id: `${SAMPLE_IDS[1]}-a`,
          at: ago(2 * day - hour),
          ratings: { mood: 6, focus: 6, anxiety: 4, energy: 6 },
          notes: '',
        },
        {
          id: `${SAMPLE_IDS[1]}-b`,
          at: ago(2 * day - 3 * hour),
          ratings: { mood: 7, focus: 5, anxiety: 3, pain: 3, energy: 5 },
          notes: 'Sample note, so you can see where a note sits on the timeline.',
        },
        {
          id: `${SAMPLE_IDS[1]}-c`,
          at: ago(2 * day - 8 * hour),
          ratings: { sleep: 6, energy: 4, anxiety: 3 },
          notes: '',
        },
      ],
    },
    {
      id: SAMPLE_IDS[2],
      sample: true,
      productName: 'Sample Mint Tincture',
      form: 'tincture',
      thcMg: 1,
      cbdMg: 2,
      takenAt: tincture,
      checkIns: [
        {
          id: `${SAMPLE_IDS[2]}-a`,
          at: ago(1 * day - 45 * 60_000),
          ratings: { mood: 5, focus: 5, anxiety: 4, pain: 5 },
          notes: '',
        },
        {
          id: `${SAMPLE_IDS[2]}-b`,
          at: ago(1 * day - 4 * hour),
          ratings: { mood: 6, focus: 5, anxiety: 3, pain: 4, energy: 4 },
          notes: 'Sample note.',
        },
      ],
    },
  ]
}
