import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FormInput } from '../components/common/form/FormInput';
import { FormSelect } from '../components/common/form/FormSelect';
import { FormCheckbox } from '../components/common/form/FormCheckbox';

/**
 * RegisterPage Component
 * Demonstrates:
 * 1. Form handling with Validation Strategies
 * 2. Reusable input components (FormInput, FormSelect, FormCheckbox)
 * 3. Screen-friendly formatting matching attached reference style
 */
export default function RegisterPage() {
  const navigate = useNavigate();
  const { register, isAuthenticated, demoLogin } = useAuth();

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  // Form Fields State
  const [formData, setFormData] = useState({
    fullName: '',
    rollNo: '',
    email: '',
    department: 'Computer Science & Engineering',
    year: '1st Year',
    accountType: 'student',
    password: '',
    confirmPassword: '',
    agreeTerms: false
  });

  const [touched, setTouched] = useState({});
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [globalError, setGlobalError] = useState('');

  // Password strength scoring
  const getPasswordStrength = () => {
    const pw = formData.password;
    if (!pw) return 0;
    let score = 0;
    if (pw.length >= 8) score++;
    if (/[A-Z]/.test(pw)) score++;
    if (/[0-9]/.test(pw)) score++;
    if (/[^A-Za-z0-9]/.test(pw)) score++;
    return score;
  };

  const strength = getPasswordStrength();
  const strengthLabels = ['Too Weak', 'Weak', 'Fair', 'Strong', 'Very Strong'];
  const strengthColors = ['#ef4444', '#ef4444', '#fbbf24', '#4ade80', '#4ade80'];

  // Field Validation Strategy
  const validateField = (name, value) => {
    let error = '';
    switch (name) {
      case 'fullName':
        if (!value || !value.trim()) {
          error = 'Full name is required.';
        }
        break;
      case 'email':
        if (!value || !value.trim()) {
          error = 'Email address is required.';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
          error = 'Please enter a valid email address.';
        }
        break;
      case 'password':
        if (!value) {
          error = 'Password is required.';
        } else if (value.length < 6) {
          error = 'Password must be at least 6 characters.';
        }
        break;
      case 'confirmPassword':
        if (value !== formData.password) {
          error = 'Passwords do not match.';
        }
        break;
      case 'agreeTerms':
        if (!value) {
          error = 'You must agree to the Terms & Conditions.';
        }
        break;
      default:
        break;
    }
    return error;
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    const val = type === 'checkbox' ? checked : value;

    setFormData((prev) => ({ ...prev, [name]: val }));

    if (touched[name]) {
      const fieldError = validateField(name, val);
      setErrors((prev) => ({ ...prev, [name]: fieldError }));
    }
  };

  const handleBlur = (e) => {
    const { name, value, type, checked } = e.target;
    const val = type === 'checkbox' ? checked : value;

    setTouched((prev) => ({ ...prev, [name]: true }));
    const fieldError = validateField(name, val);
    setErrors((prev) => ({ ...prev, [name]: fieldError }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setGlobalError('');

    const newErrors = {};
    const allTouched = {};
    Object.keys(formData).forEach((key) => {
      allTouched[key] = true;
      const err = validateField(key, formData[key]);
      if (err) newErrors[key] = err;
    });

    setTouched(allTouched);
    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      setGlobalError('Please resolve validation errors before continuing.');
      return;
    }

    try {
      await register({
        name: formData.fullName.trim(),
        rollNo:
          formData.rollNo.trim() ||
          `ID-${Math.floor(100000 + Math.random() * 900000)}`,
        email: formData.email.trim(),
        password: formData.password,
        department: formData.department,
        year: formData.year,
        role: formData.accountType
      });

      navigate('/dashboard');
    } catch (err) {
      setGlobalError(err.message || 'Registration failed.');
    }
  };

  return (
    <div className="auth-page-container">
      <div className="auth-split-card">
        {/* LEFT PANEL: ATMOSPHERIC BANNER */}
        <div
          className="auth-left-banner"
          style={{
            backgroundImage: `url('https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=1200&q=85')`
          }}
        >
          <div className="auth-banner-top">
            <div className="auth-banner-logo">
              NEXUS<span>®</span>
            </div>
            <Link to="/" className="auth-back-pill">
              Back to website ↗
            </Link>
          </div>

          <div className="auth-banner-bottom">
            <h2 className="auth-banner-tagline">
              Capturing Moments,
              <br />
              Creating Memories
            </h2>
            <div className="auth-carousel-dots">
              <span className="auth-carousel-dot active" />
              <span className="auth-carousel-dot inactive" />
              <span className="auth-carousel-dot inactive" />
            </div>
          </div>
        </div>

        {/* RIGHT PANEL: REGISTRATION FORM */}
        <div className="auth-right-panel">
          <h1 className="auth-title">Create an account</h1>
          <div className="auth-subtitle">
            Already have an account? <Link to="/login">Log in</Link>
          </div>

          {globalError && (
            <div className="alert-box error" style={{ marginBottom: 14 }}>
              ⚠️ {globalError}
            </div>
          )}

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            {/* Full Name & Account Type Row */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1.4fr 1fr',
                gap: 12
              }}
            >
              <FormInput
                label="Full Name"
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                onBlur={handleBlur}
                error={errors.fullName}
                touched={touched.fullName}
                placeholder="e.g. Aarav Mehta"
                required
              />

              <FormSelect
                label="Persona"
                name="accountType"
                value={formData.accountType}
                onChange={handleChange}
                onBlur={handleBlur}
                options={[
                  { value: 'student', label: 'Student' },
                  { value: 'faculty', label: 'Faculty' },
                  { value: 'guest', label: 'Guest' }
                ]}
              />
            </div>

            {/* Roll Number & Email Row */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 12
              }}
            >
              <FormInput
                label="Member ID"
                name="rollNo"
                value={formData.rollNo}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="e.g. 2210990421"
              />

              <FormInput
                label="Email Address"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                onBlur={handleBlur}
                error={errors.email}
                touched={touched.email}
                placeholder="you@domain.com"
                required
              />
            </div>

            {/* Department & Year (if student or faculty) */}
            {formData.accountType !== 'guest' && (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1.5fr 1fr',
                  gap: 12
                }}
              >
                <FormSelect
                  label="Department"
                  name="department"
                  value={formData.department}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  options={[
                    { value: 'Computer Science & Engineering', label: 'CSE / Tech' },
                    { value: 'Electronics & Communication', label: 'ECE' },
                    { value: 'Mechanical & Mechatronics', label: 'Mechanical' },
                    { value: 'Business School & Management', label: 'Business / MBA' },
                    { value: 'School of Planning & Architecture', label: 'Architecture' },
                    { value: 'Mass Communication & Media', label: 'Media Studies' }
                  ]}
                />

                <FormSelect
                  label="Year"
                  name="year"
                  value={formData.year}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  options={[
                    '1st Year',
                    '2nd Year',
                    '3rd Year',
                    '4th Year',
                    'Postgraduate'
                  ]}
                />
              </div>
            )}

            {/* Password & Confirm Password Row */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 12
              }}
            >
              <FormInput
                label="Password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                value={formData.password}
                onChange={handleChange}
                onBlur={handleBlur}
                error={errors.password}
                touched={touched.password}
                placeholder="Min 6 characters"
                required
              />

              <FormInput
                label="Confirm Password"
                name="confirmPassword"
                type={showPassword ? 'text' : 'password'}
                value={formData.confirmPassword}
                onChange={handleChange}
                onBlur={handleBlur}
                error={errors.confirmPassword}
                touched={touched.confirmPassword}
                placeholder="Repeat password"
                required
              />
            </div>

            {/* Password Strength Indicator */}
            {formData.password && (
              <div style={{ marginTop: -10, marginBottom: 12 }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: 11,
                    color: '#9b96a4',
                    marginBottom: 4
                  }}
                >
                  <span>
                    Strength:{' '}
                    <strong style={{ color: strengthColors[strength] }}>
                      {strengthLabels[strength]}
                    </strong>
                  </span>
                  <span>
                    {formData.confirmPassword &&
                      (formData.password === formData.confirmPassword
                        ? '✅ Matches'
                        : '❌ Mismatch')}
                  </span>
                </div>
                <div
                  style={{
                    height: 3,
                    background: 'rgba(255, 255, 255, 0.08)',
                    borderRadius: 2,
                    overflow: 'hidden'
                  }}
                >
                  <div
                    style={{
                      width: `${(strength / 4) * 100}%`,
                      height: '100%',
                      background: strengthColors[strength],
                      transition: 'all 0.3s ease'
                    }}
                  />
                </div>
              </div>
            )}

            {/* Terms & Conditions Checkbox */}
            <FormCheckbox
              id="agreeTerms"
              name="agreeTerms"
              checked={formData.agreeTerms}
              onChange={handleChange}
              onBlur={handleBlur}
              error={errors.agreeTerms}
              touched={touched.agreeTerms}
              required
            >
              I agree to the Terms &amp; Conditions and Campus Code of Conduct.
            </FormCheckbox>

            <button type="submit" className="auth-primary-btn">
              Create account →
            </button>
          </form>

          {/* Social Row */}
          <div className="auth-divider">
            <span>Or register with</span>
          </div>

          <div className="auth-social-row">
            <button
              type="button"
              className="auth-social-btn"
              onClick={() => {
                demoLogin('student');
                navigate('/dashboard');
              }}
              title="Instant Google Registration"
            >
              <span>Google</span>
            </button>
            <button
              type="button"
              className="auth-social-btn"
              onClick={() => {
                demoLogin('guest');
                navigate('/dashboard');
              }}
              title="Instant Apple Registration"
            >
              <span>Apple</span>
            </button>
          </div>

          {/* 1-Click Fast Evaluator Login */}
          <div className="auth-demo-bar">
            <div className="auth-demo-label">Evaluator 1-Click Instant Unlock:</div>
            <button
              type="button"
              className="auth-demo-btn"
              onClick={() => {
                demoLogin('student');
                navigate('/dashboard');
              }}
            >
              ⚡ 1-Click Login as Student (Aarav Mehta · 2210990421)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
