import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { loginUser, registerUser } from '../../api/financialApi';
import './LoginPage.css';

function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { loginSession } = useApp();

  const [isRegister, setIsRegister] = useState(searchParams.get('mode') === 'register');

  useEffect(() => {
    setIsRegister(searchParams.get('mode') === 'register');
  }, [searchParams]);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const errors = {};
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!name.trim() && isRegister) {
      errors.name = 'Please enter your full name';
    }
    if (!email.trim()) {
      errors.email = 'Email is required';
    } else if (!emailPattern.test(email)) {
      errors.email = 'Enter a valid email address';
    }
    if (!password) {
      errors.password = 'Password is required';
    } else if (isRegister && password.length < 6) {
      errors.password = 'Password must be at least 6 characters';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (!validate()) return;
    setLoading(true);

    try {
      if (isRegister) {
        const result = await registerUser({ name, email, password });
        if (result.success) {
          if (result.token && result.user) {
            loginSession(result.user, result.token);
            navigate(location.state?.from?.pathname || '/dashboard', { replace: true });
            return;
          }
          setSuccess('Account created! You can now log in.');
          setIsRegister(false);
          setName('');
          setEmail('');
          setPassword('');
          setFieldErrors({});
        }
      } else {
        const result = await loginUser({ email, password });
        if (result.success) {
          loginSession(result.user, result.token);
          navigate(location.state?.from?.pathname || '/dashboard', { replace: true });
        }
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Something went wrong. Is the backend running?';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const switchMode = () => {
    setIsRegister((prev) => !prev);
    setError('');
    setSuccess('');
    setFieldErrors({});
  };

  return (
    <div className="login-page page">
      <div className="container login-shell">

        <div className="login-brand">
          <div className="login-brand-inner">
            <h1 className="login-brand-title">Digital Asset Tracker</h1>
            <p className="login-brand-tag">
              Track your assets, understand your finances and grow your wealth with confidence.
            </p>
            <ul className="login-brand-list">
              <li>Track salary, expenses and savings</li>
              <li>Monitor gold, property and vehicles</li>
              <li>Get a personalised financial health score</li>
              <li>Receive investment recommendations</li>
            </ul>
          </div>
        </div>

        <div className="login-panel card">
          <div className="login-mode-switch">
            <button
              type="button"
              className={`login-mode-btn ${!isRegister ? 'is-active' : ''}`}
              onClick={() => isRegister && switchMode()}
            >
              Sign In
            </button>
            <button
              type="button"
              className={`login-mode-btn ${isRegister ? 'is-active' : ''}`}
              onClick={() => !isRegister && switchMode()}
            >
              Create Account
            </button>
          </div>

          <h2 className="login-title">{isRegister ? 'Create your account' : 'Welcome back'}</h2>
          <p className="login-subtitle">
            {isRegister
              ? 'Start tracking your financial assets in minutes.'
              : 'Sign in to access your financial dashboard.'}
          </p>

          {error && <div className="alert alert-error">{error}</div>}
          {success && <div className="alert alert-success">{success}</div>}

          <form className="login-form" onSubmit={handleSubmit} noValidate>
            {isRegister && (
              <div className="field">
                <label className="field-label" htmlFor="name">Full Name</label>
                <input
                  type="text"
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  className={`input ${fieldErrors.name ? 'input-invalid' : ''}`}
                />
                {fieldErrors.name && <span className="field-error">{fieldErrors.name}</span>}
              </div>
            )}

            <div className="field">
              <label className="field-label" htmlFor="email">Email</label>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className={`input ${fieldErrors.email ? 'input-invalid' : ''}`}
              />
              {fieldErrors.email && <span className="field-error">{fieldErrors.email}</span>}
            </div>

            <div className="field">
              <label className="field-label" htmlFor="password">Password</label>
              <div className="input-group">
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={isRegister ? 'At least 6 characters' : 'Enter your password'}
                  className={`input input-with-action ${fieldErrors.password ? 'input-invalid' : ''}`}
                />
                <button
                  type="button"
                  className="input-action"
                  onClick={() => setShowPassword((prev) => !prev)}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
              {fieldErrors.password && <span className="field-error">{fieldErrors.password}</span>}
            </div>

            <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={loading}>
              {loading ? 'Please wait...' : isRegister ? 'Create Account' : 'Sign In'}
            </button>
          </form>

          <p className="login-alt">
            {isRegister ? 'Already have an account?' : "Don't have an account?"}{' '}
            <button type="button" className="login-alt-link" onClick={switchMode}>
              {isRegister ? 'Sign in here' : 'Create a free account'}
            </button>
          </p>

          <div className="login-trust">
            <span className="login-trust-item">Secured</span>
            <span className="login-trust-item">Free to use</span>
            <span className="login-trust-item">India-focused</span>
          </div>
        </div>

      </div>
    </div>
  );
}

export default LoginPage;