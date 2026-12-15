import React from 'react';

/**
 * Reusable FormSelect Component
 * Features:
 * 1. Accessible native select with styled chevron
 * 2. Real-time validation feedback
 * 3. Screen-friendly formatting
 */
export function FormSelect({
  label,
  name,
  value,
  onChange,
  onBlur,
  error,
  touched,
  options = [],
  required = false,
  helperText,
  disabled = false
}) {
  const hasError = Boolean(touched && error);

  return (
    <div className="form-group">
      {label && (
        <label htmlFor={name} className="form-label">
          {label}
          {required && (
            <span style={{ color: 'var(--accent)', marginLeft: 4 }}>*</span>
          )}
        </label>
      )}

      <select
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        disabled={disabled}
        aria-invalid={hasError}
        aria-describedby={hasError ? `${name}-error` : undefined}
        style={{
          borderColor: hasError
            ? 'var(--red)'
            : touched && !error
            ? 'var(--green)'
            : undefined
        }}
      >
        {options.map((opt) => {
          const optValue = typeof opt === 'object' ? opt.value : opt;
          const optLabel = typeof opt === 'object' ? opt.label : opt;
          return (
            <option key={optValue} value={optValue}>
              {optLabel}
            </option>
          );
        })}
      </select>

      {hasError && (
        <span
          id={`${name}-error`}
          role="alert"
          style={{
            fontSize: 12,
            color: 'var(--red)',
            marginTop: 4,
            display: 'flex',
            alignItems: 'center',
            gap: 4
          }}
        >
          ⚠️ {error}
        </span>
      )}

      {!hasError && helperText && (
        <span
          style={{
            fontSize: 11,
            color: 'var(--muted)',
            marginTop: 3
          }}
        >
          {helperText}
        </span>
      )}
    </div>
  );
}

export default FormSelect;
