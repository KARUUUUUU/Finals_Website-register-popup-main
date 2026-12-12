import React, { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { FiEye, FiEyeOff, FiAlertTriangle, FiGift, FiPackage, FiZap, FiArrowLeft } from 'react-icons/fi';
import { API_URL } from '../api';
import { useShop } from '../context/ShopContext';
import Logo from './Logo';
import '../css_files/AuthPage.css';

// One page for both /signin and /signup. The two forms share a card with tabs,
// so switching keeps the name and email typed so far (passwords are cleared).
// While a request is running the form is locked and the button says what is happening.

const errorText = (err, fallback) => {
  if (!err.response) return 'Cannot reach the server. Is the backend running?';
  return err.response.data?.message || fallback;
};

const PasswordInput = ({ id, value, onChange, autoComplete, disabled, minLength }) => {
  const [show, setShow] = useState(false);
  return (
    <span className="eh-auth__pw">
      <input
        id={id}
        type={show ? 'text' : 'password'}
        value={value}
        onChange={onChange}
        autoComplete={autoComplete}
        disabled={disabled}
        minLength={minLength}
        required
      />
      <button
        type="button"
        className="eh-auth__eye"
        onClick={() => setShow((s) => !s)}
        aria-label={show ? 'Hide password' : 'Show password'}
        disabled={disabled}
      >
        {show ? <FiEyeOff size={16} /> : <FiEye size={16} />}
      </button>
    </span>
  );
};

const AuthPage = () => {
  const { user, completeSignIn } = useShop();
  const navigate = useNavigate();
  const location = useLocation();
  const mode = location.pathname === '/signup' ? 'signup' : 'signin';
  const from = location.state?.from;
  const returnTo = from ? `${from.pathname}${from.search || ''}` : '/';
  // Keep the page's own state (e.g. a Buy now item at checkout) when sending them back
  const returnState = from?.state ?? null;

  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [status, setStatus] = useState(''); // '' when idle, otherwise the loading label
  const [error, setError] = useState('');
  const firstField = useRef(null);
  const loading = Boolean(status);

  // Switching tabs keeps the name and email but clears passwords and errors.
  useEffect(() => {
    setError('');
    setForm((f) => ({ ...f, password: '', confirm: '' }));
    firstField.current?.focus();
  }, [mode]);

  const set = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    if (error) setError('');
  };

  const signInWith = async (email, password) => {
    const { data } = await axios.post(`${API_URL}/api/users/login`, { email, password });
    setStatus('Syncing your cart…');
    await completeSignIn(data);
    return data;
  };

  const submit = async (e) => {
    e.preventDefault();
    if (loading) return;
    const email = form.email.trim();

    if (mode === 'signup' && form.password !== form.confirm) {
      setError('Passwords do not match.');
      return;
    }

    setError('');
    try {
      if (mode === 'signup') {
        setStatus('Creating your account…');
        await axios.post(`${API_URL}/register`, {
          name: form.name.trim(), email, password: form.password, passwordConfirm: form.confirm,
        });
        setStatus('Signing you in…');
      } else {
        setStatus('Signing in…');
      }
      await signInWith(email, form.password);
      navigate(returnTo, { replace: true, state: returnState });
    } catch (err) {
      setStatus('');
      setError(errorText(err, mode === 'signup' ? 'Could not create your account.' : 'Could not sign you in.'));
    }
  };

  // Already signed in (e.g. opened /signin from history): go where they were headed.
  if (user && !loading) return <Navigate to={returnTo} replace state={returnState} />;

  const tabState = { state: location.state, replace: true };

  return (
    <div className="eh-page eh-auth">
      <div className="eh-auth__wrap">
        {/* Left: brand panel */}
        <aside className="eh-auth__aside">
          <Logo size={64} />
          <span className="eh-kicker">Extra Hours members</span>
          <h2 className="eh-auth__headline">
            {mode === 'signup' ? <>Clock in for <span>extra hours.</span></> : <>Welcome back, <span>night owl.</span></>}
          </h2>
          <p className="eh-auth__lede">
            One account for drinks, merch and every café in Tokyo, Kyoto, Osaka and Sapporo.
          </p>
          <ul className="eh-auth__perks">
            <li><FiGift /> Member-only deals and drops</li>
            <li><FiPackage /> Your cart follows you across devices</li>
            <li><FiZap /> Faster checkout for pickup and delivery</li>
          </ul>
        </aside>

        {/* Right: the form */}
        <section className={`eh-panel eh-auth__card ${loading ? 'is-loading' : ''}`} aria-busy={loading}>
          <span className="eh-auth__progress" aria-hidden="true" />

          <button type="button" className="eh-back eh-auth__back" onClick={() => navigate(returnTo, { state: returnState })} disabled={loading}>
            <FiArrowLeft /> Back
          </button>

          <div className="eh-auth__tabs" role="tablist">
            <Link to="/signin" {...tabState} role="tab" aria-selected={mode === 'signin'}
              className={`eh-auth__tab ${mode === 'signin' ? 'is-on' : ''}`} onClick={(e) => loading && e.preventDefault()}>
              Sign in
            </Link>
            <Link to="/signup" {...tabState} role="tab" aria-selected={mode === 'signup'}
              className={`eh-auth__tab ${mode === 'signup' ? 'is-on' : ''}`} onClick={(e) => loading && e.preventDefault()}>
              Create account
            </Link>
          </div>

          <h1 className="eh-auth__title">{mode === 'signup' ? 'Create account' : 'Sign in'}</h1>
          <p className="eh-auth__sub">
            {mode === 'signup' ? 'It takes less than a minute.' : 'Sign in to check out and keep your cart.'}
          </p>

          <form onSubmit={submit} noValidate={false}>
            <fieldset disabled={loading} className="eh-auth__fields">
              {mode === 'signup' && (
                <label className="eh-auth__field" htmlFor="auth-name">Full name
                  <input id="auth-name" ref={firstField} value={form.name} onChange={set('name')} autoComplete="name" required />
                </label>
              )}
              <label className="eh-auth__field" htmlFor="auth-email">Email
                <input
                  id="auth-email"
                  ref={mode === 'signin' ? firstField : undefined}
                  type="email"
                  value={form.email}
                  onChange={set('email')}
                  autoComplete="email"
                  required
                />
              </label>
              <label className="eh-auth__field" htmlFor="auth-password">Password
                <PasswordInput
                  id="auth-password"
                  value={form.password}
                  onChange={set('password')}
                  autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                  disabled={loading}
                  minLength={mode === 'signup' ? 6 : undefined}
                />
                {mode === 'signup' && <small>At least 6 characters.</small>}
              </label>
              {mode === 'signup' && (
                <label className="eh-auth__field" htmlFor="auth-confirm">Confirm password
                  <PasswordInput id="auth-confirm" value={form.confirm} onChange={set('confirm')} autoComplete="new-password" disabled={loading} />
                </label>
              )}
            </fieldset>

            {error && (
              <p className="eh-auth__error" role="alert"><FiAlertTriangle /> {error}</p>
            )}

            <button type="submit" className="eh-btn eh-btn--primary eh-btn--block eh-auth__submit" disabled={loading}>
              {loading ? (
                <><span className="eh-spinner" aria-hidden="true" /> {status}</>
              ) : mode === 'signup' ? 'Create account' : 'Sign in'}
            </button>
            <p className="eh-auth__live" aria-live="polite">{status}</p>
          </form>

          <p className="eh-auth__switch">
            {mode === 'signup' ? (
              <>Already a member? <Link to="/signin" {...tabState}>Sign in</Link></>
            ) : (
              <>New here? <Link to="/signup" {...tabState}>Create an account</Link></>
            )}
          </p>
        </section>
      </div>
    </div>
  );
};

export default AuthPage;
