import type { ChangeEvent } from 'react';

interface TextAreaProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  hint?: string;
  error?: string;
  rows?: number;
  maxLength?: number;
  placeholder?: string;
}

export function TextArea({
  id,
  label,
  value,
  onChange,
  hint,
  error,
  rows = 3,
  maxLength,
  placeholder,
}: TextAreaProps) {
  const describedBy =
    [hint !== undefined ? `${id}-hint` : null, error !== undefined ? `${id}-error` : null]
      .filter((reference): reference is string => reference !== null)
      .join(' ') || undefined;

  return (
    <div className="field">
      <label className="field__label" htmlFor={id}>
        {label}
        <span className="field__optional">(اختياري)</span>
      </label>
      <textarea
        id={id}
        className={`field__textarea${error !== undefined ? ' field__textarea--invalid' : ''}`}
        rows={rows}
        maxLength={maxLength}
        placeholder={placeholder}
        value={value}
        aria-invalid={error !== undefined ? true : undefined}
        aria-describedby={describedBy}
        onChange={(event: ChangeEvent<HTMLTextAreaElement>) => onChange(event.target.value)}
      />
      {hint !== undefined && error === undefined && (
        <p className="field__hint" id={`${id}-hint`}>
          {hint}
        </p>
      )}
      {error !== undefined && (
        <p className="field__error" id={`${id}-error`}>
          {error}
        </p>
      )}
    </div>
  );
}
