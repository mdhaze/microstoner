import { EFFECTS } from '../catalog.ts'
import type { EffectKey } from '../types.ts'

type ScaleInputProps = {
  effectKey: EffectKey
  value: number | null
  onChange: (value: number | null) => void
}

export function ScaleInput({ effectKey, value, onChange }: ScaleInputProps) {
  const effect = EFFECTS.find((item) => item.key === effectKey)
  if (!effect) return null
  const hintId = `scale-${effect.key}-hint`
  const labelId = `scale-${effect.key}-label`
  const endsId = `scale-${effect.key}-ends`

  return (
    <div className="scale">
      <div className="scale-top">
        <span id={labelId} className="scale-label">
          {effect.label}
        </span>
        <span className="scale-value">{value === null ? 'Not rated' : value}</span>
      </div>
      <p id={hintId} className="hint">
        {effect.meaning}
      </p>
      {value === null ? (
        <button
          type="button"
          className="button-secondary"
          aria-describedby={hintId}
          onClick={() => onChange(5)}
        >
          Rate {effect.label.toLowerCase()}
        </button>
      ) : (
        <>
          <input
            id={`scale-${effect.key}`}
            type="range"
            min={0}
            max={10}
            step={1}
            value={value}
            aria-labelledby={labelId}
            aria-describedby={`${hintId} ${endsId}`}
            onChange={(event) => onChange(Number(event.target.value))}
          />
          <div id={endsId} className="scale-ends">
            <span>{effect.low}</span>
            <span>{effect.high}</span>
          </div>
          <button type="button" className="button-quiet" onClick={() => onChange(null)}>
            Clear {effect.label.toLowerCase()}
          </button>
        </>
      )}
    </div>
  )
}
