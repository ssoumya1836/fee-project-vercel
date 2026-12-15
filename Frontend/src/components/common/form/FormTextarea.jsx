import React from 'react';

/**
 * Reusable FormTextarea Component
 * Features:
 * 1. Controlled textarea with character counter
 * 2. Validation error handling
 * 3. Consistent dark styling
 */
export function FormTextarea({
  label,
  name,
  value,
  onChange,
  onBlur,
  error,
  touched,
  placeholder,
  required = false,
  rows = 4,
  maxLength = 1000,
  helperText,
  disabled = false
}) {
  const hasError = Boolean(touched && error);

  return (
    <div className="form-group">
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'baseline'
        }}
      >
        {label && (
          <label htmlFor={name} className="form-label">
            {label}
            {required && (
              <span style={{ color: 'var(--accent)', marginLeft: 4 }}>*</span>
            )}
          </label>
        )}
        {maxLength && (
          <span style={{ fontSize: 11, color: 'var(--muted)' }}>
            {(value || '').length}/{maxLength}
          </span>
        )}
      </div>

      <textarea
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        rows={rows}
        maxLength={maxLength}
        placeholder={placeholder}
        disabled={disabled}
        aria-invalid={hasError}
        aria-describedby={hasError ? `${name}-error` : undefined}
        style={{
          resize: 'vertical',
          minHeight: 90,
          borderColor: hasError
            ? 'var(--red)'
            : touched && !error && value
            ? 'var(--green)'
            : undefined
        }}
      />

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

export default FormTextarea;
