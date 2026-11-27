import { useEffect, useId, useRef, useState } from 'react';
import { useLeaderboard } from '../context/LeaderboardContext.jsx';
import { isSupabaseConfigured, SUPABASE_CONFIG_ERROR } from '../lib/supabase.js';
import { attachFormValidationSync } from '../utils/domHelpers.jsx';
import { ModalDialog } from './ModalDialog.jsx';

export function LoginModal({
  open,
  onClose,
  onSuccess,
  loginFn,
  recoveryMode = false,
  onRecoveryComplete,
  title = 'Admin Login',
  subtitle = '',
  dismissible = true,
  backLink = null,
}) {
  const { requestPasswordReset, updatePassword, setPasswordRecovery } = useLeaderboard();

  const formRef = useRef(null);
  const emailRef = useRef(null);
  const passRef = useRef(null);
  const syncRef = useRef(null);

  const emailId = useId();
  const emailHintId = useId();
  const emailErrId = useId();
  const passId = useId();
  const passHintId = useId();
  const passErrId = useId();
  const toggleWarnId = useId();

  const [mode, setMode] = useState(recoveryMode ? 'recovery' : 'signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [errorBanner, setErrorBanner] = useState('');
  const [statusBanner, setStatusBanner] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!formRef.current) return undefined;
    syncRef.current = attachFormValidationSync(formRef.current);
    return () => syncRef.current?.cleanup();
  }, [mode]);

  useEffect(() => {
    if (open) {
      setMode(recoveryMode ? 'recovery' : 'signin');
      setEmail('');
      setPassword('');
      setShowPass(false);
      setErrorBanner('');
      setStatusBanner('');
      requestAnimationFrame(() => {
        syncRef.current?.resetAll();
        if (recoveryMode) {
          passRef.current?.focus();
        } else {
          emailRef.current?.focus();
        }
      });
    }
  }, [open, recoveryMode]);

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setPassword('');
    setShowPass(false);
    setErrorBanner('');
    setStatusBanner('');
    requestAnimationFrame(() => {
      syncRef.current?.resetAll();
      if (nextMode === 'recovery') {
        passRef.current?.focus();
      } else {
        emailRef.current?.focus();
      }
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorBanner('');
    setStatusBanner('');

    if (!isSupabaseConfigured) {
      setErrorBanner(SUPABASE_CONFIG_ERROR);
      return;
    }

    if (!formRef.current?.checkValidity()) {
      formRef.current?.querySelector(':invalid')?.focus();
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'forgot') {
        const res = await requestPasswordReset(email);
        if (!res.ok) {
          setErrorBanner(res.error || 'Could not send password reset email.');
          emailRef.current?.focus();
          return;
        }
        setStatusBanner(
          `Password reset link sent to ${email.trim()}. Check your inbox and open the link to set a new password.`
        );
        return;
      }

      if (mode === 'recovery') {
        const res = await updatePassword(password);
        if (!res.ok) {
          setErrorBanner(res.error || 'Could not update password.');
          passRef.current?.focus();
          return;
        }
        onRecoveryComplete?.();
        return;
      }

      const res = await loginFn(email, password);
      if (!res.ok) {
        setErrorBanner(res.error || 'Invalid email or password.');
        passRef.current?.focus();
        return;
      }
      onSuccess?.(res);
    } finally {
      setSubmitting(false);
    }
  };

  const dialogTitle =
    mode === 'forgot' ? 'Reset Admin Password' : mode === 'recovery' ? 'Set New Password' : title;

  const dialogSubtitle =
    mode === 'forgot'
      ? 'Enter your admin email address and we will send a password recovery link.'
      : mode === 'recovery'
        ? 'Enter a new password for your admin account.'
        : subtitle;

  return (
    <ModalDialog
      open={open}
      onClose={dismissible ? onClose : undefined}
      title={dialogTitle}
      subtitle={dialogSubtitle}
      closedby={dismissible ? 'any' : 'none'}
      showCloseButton={dismissible}
      closeLabel="Close login dialog"
    >
      <form ref={formRef} className="form-stack" method="post" onSubmit={handleSubmit} noValidate>
        {!isSupabaseConfigured && (
          <div className="form-alert" role="alert">
            {SUPABASE_CONFIG_ERROR}
          </div>
        )}

        <div className="form-alert" role="alert" hidden={!errorBanner}>
          {errorBanner}
        </div>

        <div className="form-status" role="status" hidden={!statusBanner}>
          {statusBanner}
        </div>

        {mode !== 'recovery' && (
          <div className="field-group">
            <label htmlFor={emailId}>Admin Email</label>
            <span id={emailHintId} className="field-hint">
              Enter your admin email address.
            </span>
            <input
              ref={emailRef}
              type="email"
              id={emailId}
              name="email"
              className="input-control"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="username"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              enterKeyHint={mode === 'forgot' ? 'done' : 'next'}
              aria-describedby={emailHintId}
              data-error={emailErrId}
              required
            />
            <span id={emailErrId} className="error-msg">
              Error: Please enter a valid email address.
            </span>
          </div>
        )}

        {mode !== 'forgot' && (
          <div className="field-group">
            <div className="field-label-row">
              <label htmlFor={passId}>{mode === 'recovery' ? 'New Password' : 'Password'}</label>
              {mode === 'signin' && (
                <button
                  type="button"
                  className="text-link-btn"
                  onClick={() => switchMode('forgot')}
                >
                  Forgot password?
                </button>
              )}
            </div>
            <span id={passHintId} className="field-hint">
              Minimum 6 characters.
            </span>
            <div className="input-with-action">
              <input
                ref={passRef}
                type={showPass ? 'text' : 'password'}
                id={passId}
                name="password"
                className="input-control"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={mode === 'recovery' ? 'new-password' : 'current-password'}
                minLength={6}
                enterKeyHint="done"
                aria-describedby={passHintId}
                data-error={passErrId}
                required
              />
              <button
                type="button"
                className="password-toggle"
                aria-pressed={showPass}
                aria-label={showPass ? 'Hide password' : 'Show password'}
                aria-describedby={toggleWarnId}
                onClick={() => setShowPass((prev) => !prev)}
              >
                {showPass ? 'Hide' : 'Show'}
              </button>
              <span id={toggleWarnId} className="visually-hidden">
                Warning: this will display your password on the screen.
              </span>
            </div>
            <span id={passErrId} className="error-msg">
              Error: Password must be at least 6 characters.
            </span>
          </div>
        )}

        <div className="dialog-actions">
          {mode === 'forgot' ? (
            <button
              type="button"
              className="btn-pill btn-ghost"
              onClick={() => switchMode('signin')}
            >
              Back to Sign In
            </button>
          ) : mode === 'recovery' ? (
            <button
              type="button"
              className="btn-pill btn-ghost"
              onClick={() => setPasswordRecovery(false)}
            >
              Cancel
            </button>
          ) : (
            backLink
          )}

          <div className="dialog-actions-end">
            {dismissible && mode !== 'recovery' && (
              <button type="button" className="btn-pill btn-ghost" onClick={onClose}>
                Cancel
              </button>
            )}
            <button
              type="submit"
              className="btn-pill btn-primary-glow"
              disabled={submitting}
            >
              {submitting
                ? mode === 'forgot'
                  ? 'Sending...'
                  : mode === 'recovery'
                    ? 'Updating...'
                    : 'Signing In...'
                : mode === 'forgot'
                  ? 'Send Reset Link'
                  : mode === 'recovery'
                    ? 'Update Password'
                    : 'Sign In to Console'}
            </button>
          </div>
        </div>
      </form>
    </ModalDialog>
  );
}
