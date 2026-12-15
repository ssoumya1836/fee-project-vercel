import React from 'react';

/**
 * Reusable FormInput Component
 * Demonstrates:
 * 1. Controlled component pattern
 * 2. Real-time validation feedback
 * 3. Accessible aria labels & error announcements
 * 4. Readable code formatting (lines within visible screen)
 */
export function FormInput({
  label,
  name,
  type = 'text',
  value,
  onChange,
  onBlur,
  error,
  touched,
  placeholder,
  required = false,
  helperText,
  icon,
  maxLength,
  disabled = false,
  autoComplete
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

      <div style={{ position: 'relative', width: '100%' }}>
        {icon && (
          <span
            style={{
              position: 'absolute',
              left: 14,
              top: '50%',
              transform: 'translateY(-50%)',
              pointerEvents: 'none',
              fontSize: 14,
              opacity: 0.7
            }}
          >
            {icon}
          </span>
        )}

        <input
          id={name}
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          placeholder={placeholder}
          required={required}
          maxLength={maxLength}
          disabled={disabled}
          autoComplete={autoComplete}
          aria-invalid={hasError}
          aria-describedby={hasError ? `${name}-error` : undefined}
          style={{
            paddingLeft: icon ? 40 : 14,
            borderColor: hasError
              ? 'var(--red)'
              : touched && !error && value
              ? 'var(--green)'
              : undefined
          }}
        />
      </div>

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

export default FormInput;
