import React from 'react';

/**
 * Reusable FormCheckbox Component
 * Features:
 * 1. Accessible custom checkbox control
 * 2. Error message integration
 * 3. Supports children for links / complex labels
 */
export function FormCheckbox({
  id,
  name,
  checked,
  onChange,
  onBlur,
  error,
  touched,
  children,
  required = false
}) {
  const hasError = Boolean(touched && error);

  return (
    <div style={{ marginBottom: 16 }}>
      <label
        htmlFor={id || name}
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          gap: 10,
          cursor: 'pointer',
          fontSize: 13,
          color: 'var(--text)',
          userSelect: 'none'
        }}
      >
        <input
          id={id || name}
          name={name}
          type="checkbox"
          checked={checked}
          onChange={onChange}
          onBlur={onBlur}
          required={required}
          aria-invalid={hasError}
          style={{ marginTop: 2 }}
        />
        <span style={{ lineHeight: 1.4 }}>{children}</span>
      </label>

      {hasError && (
        <span
          role="alert"
          style={{
            display: 'block',
            fontSize: 12,
            color: 'var(--red)',
            marginTop: 4,
            marginLeft: 27
          }}
        >
          ⚠️ {error}
        </span>
      )}
    </div>
  );
}

export default FormCheckbox;
