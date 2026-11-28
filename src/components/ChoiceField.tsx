type Choice<T extends string> = {
  value: T
  label: string
}

type ChoiceFieldProps<T extends string> = {
  legend: string
  name: string
  value: T
  options: readonly Choice<T>[]
  onChange: (value: T) => void
  hint?: string
}

export function ChoiceField<T extends string>({ legend, name, value, options, onChange, hint }: ChoiceFieldProps<T>) {
  return (
    <fieldset className="field">
      <legend>{legend}</legend>
      {hint ? <p className="hint">{hint}</p> : null}
      <div className="choices">
        {options.map((option) => {
          const selected = value === option.value
          return (
            <label key={option.value} className={selected ? 'choice selected' : 'choice'}>
              <input
                type="radio"
                name={name}
                value={option.value}
                checked={selected}
                onChange={() => onChange(option.value)}
              />
              {option.label}
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
