import React, { useEffect, useState } from 'react';
import { CheckCircle2, KeyRound, Lock, ShieldCheck, UserPlus, XCircle } from 'lucide-react';
import { BackendNotice } from '../components/BackendNotice';
import { useLms } from '../context/LmsContext';
import { gasGet, gasPost } from '../services/gasApi';
import type { AuthUser, UserRole } from '../types/lms';

type AuthMode = 'login' | 'register' | 'forgot' | 'claim-admin';

export const AuthPage: React.FC = () => {
  const { isConnected, setSession, navigate, routeParam, healthInfo, refreshCatalog } = useLms();

  const [mode, setMode] = useState<AuthMode>('login');
  const [role, setRole] = useState<UserRole>('student');
  const [hasAdmin, setHasAdmin] = useState<boolean>(healthInfo?.hasAdmin ?? true);

  // Form fields
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Password reset fields
  const [resetStep, setResetStep] = useState<'request' | 'confirm'>('request');
  const [resetCode, setResetCode] = useState('');

  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isConnected) return;
    gasGet<{ hasAdmin: boolean }>('getAdminBootstrapStatus')
      .then((res) => setHasAdmin(res.hasAdmin))
      .catch(() => {});
  }, [isConnected]);

  const redirectAfterLogin = (loggedInUser: AuthUser) => {
    if (routeParam.startsWith('course:')) {
      navigate('course-detail', routeParam.slice(7));
      return;
    }
    if (loggedInUser.role === 'admin') navigate('admin-dashboard');
    else if (loggedInUser.role === 'teacher') navigate('teacher-dashboard');
    else navigate('student-dashboard');
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);
    setBusy(true);
    try {
      const res = await gasPost<{ token: string; user: AuthUser }>('login', {
        email,
        password,
        role,
      });
      setSession(res.user, res.token);
      redirectAfterLogin(res.user);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Login failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);

    if (password.length < 8) {
      setErrorMsg('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg('Password and Confirm Password do not match.');
      return;
    }

    setBusy(true);
    try {
      const res = await gasPost<{ token: string; user: AuthUser }>('registerStudent', {
        fullName,
        email,
        mobile,
        password,
      });
      setSession(res.user, res.token);
      redirectAfterLogin(res.user);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Registration failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleClaimAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (password.length < 8) {
      setErrorMsg('Admin password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }
    setBusy(true);
    try {
      const res = await gasPost<{ token: string; user: AuthUser }>('claimInitialAdmin', {
        fullName,
        email,
        password,
      });
      setSession(res.user, res.token);
      setHasAdmin(true);
      await refreshCatalog();
      navigate('admin-dashboard');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Admin setup failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);
    setBusy(true);
    try {
      if (resetStep === 'request') {
        const res = await gasPost<{ message: string }>('requestPasswordReset', { email });
        setInfoMsg(res.message);
        setResetStep('confirm');
      } else {
        if (password.length < 8 || password !== confirmPassword) {
          setErrorMsg('Passwords must match and be at least 8 characters.');
          setBusy(false);
          return;
        }
        const res = await gasPost<{ message: string }>('confirmPasswordReset', {
          email,
          code: resetCode,
          newPassword: password,
        });
        setInfoMsg(res.message);
        setMode('login');
        setResetStep('request');
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Password reset request failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-xl px-4 py-12 sm:px-6 space-y-6">
      <div className="text-center">
        <p className="text-xs font-semibold tracking-wide text-[#0284C7]">
          Meridian Academy Authentication
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold text-[#0B1F3A]">
          {mode === 'login'
            ? 'Sign In to Your Portal'
            : mode === 'register'
            ? 'Student Registration'
            : mode === 'claim-admin'
            ? 'Claim Initial Admin Account'
            : 'Reset Student Password'}
        </h1>
      </div>

      {!isConnected && (
        <BackendNotice
          title="Connect Google Sheets Before Signing In"
          message="Accounts, password hashes, and session tokens are verified by your Google Apps Script backend. Connect your Web App URL to register or sign in."
        />
      )}

      {isConnected && !hasAdmin && mode !== 'claim-admin' && (
        <div className="rounded-xl border border-sky-200 bg-sky-50 p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-xs text-slate-700">
            <strong className="text-[#0B1F3A]">First-Run Setup:</strong> No administrator exists in
            your Admins sheet yet. Claim the initial Admin account now.
          </div>
          <button
            type="button"
            onClick={() => {
              setErrorMsg(null);
              setMode('claim-admin');
            }}
            className="rounded-lg bg-[#0284C7] px-3.5 py-2 text-xs font-semibold text-white hover:bg-sky-700 whitespace-nowrap shrink-0"
          >
            Claim Admin Setup
          </button>
        </div>
      )}

      <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
        {/* Mode Switch Tabs */}
        <div className="grid grid-cols-3 gap-1 rounded-lg bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setErrorMsg(null);
              setInfoMsg(null);
            }}
            className={`rounded-md py-2 text-xs font-semibold transition-colors ${
              mode === 'login' ? 'bg-white text-[#0B1F3A] shadow-sm' : 'text-slate-600'
            }`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setErrorMsg(null);
              setInfoMsg(null);
            }}
            className={`rounded-md py-2 text-xs font-semibold transition-colors ${
              mode === 'register' ? 'bg-white text-[#0B1F3A] shadow-sm' : 'text-slate-600'
            }`}
          >
            Student Register
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('forgot');
              setErrorMsg(null);
              setInfoMsg(null);
            }}
            className={`rounded-md py-2 text-xs font-semibold transition-colors ${
              mode === 'forgot' ? 'bg-white text-[#0B1F3A] shadow-sm' : 'text-slate-600'
            }`}
          >
            Forgot Password
          </button>
        </div>

        {errorMsg && (
          <div className="mt-5 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3.5 text-xs text-red-900">
            <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" />
            <span>{errorMsg}</span>
          </div>
        )}

        {infoMsg && (
          <div className="mt-5 flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-900">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
            <span>{infoMsg}</span>
          </div>
        )}

        {mode === 'login' && (
          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700">Portal Role</label>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {(['student', 'teacher', 'admin'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRole(r)}
                    className={`rounded-lg border py-2 text-xs font-semibold capitalize transition-colors ${
                      role === r
                        ? 'border-[#0284C7] bg-sky-50 text-[#0B1F3A]'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="login-email" className="block text-xs font-semibold text-slate-700">
                Email Address
              </label>
              <input
                id="login-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0284C7] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="login-pass" className="block text-xs font-semibold text-slate-700">
                Password
              </label>
              <input
                id="login-pass"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0284C7] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={busy}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#0B1F3A] py-2.5 text-sm font-semibold text-white hover:bg-[#112D53] disabled:opacity-50"
            >
              <Lock className="h-4 w-4" />
              {busy ? 'Verifying Credentials...' : `Sign In as ${role}`}
            </button>
          </form>
        )}

        {mode === 'register' && (
          <form onSubmit={handleRegister} className="mt-6 space-y-4">
            <div>
              <label htmlFor="reg-name" className="block text-xs font-semibold text-slate-700">
                Full Name
              </label>
              <input
                id="reg-name"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="David Carter"
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0284C7] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="reg-email" className="block text-xs font-semibold text-slate-700">
                  Email Address
                </label>
                <input
                  id="reg-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@example.com"
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0284C7] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="reg-mobile" className="block text-xs font-semibold text-slate-700">
                  Mobile Number
                </label>
                <input
                  id="reg-mobile"
                  type="tel"
                  required
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="+1 555 014 8890"
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0284C7] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="reg-pass" className="block text-xs font-semibold text-slate-700">
                  Password (min 8 chars)
                </label>
                <input
                  id="reg-pass"
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0284C7] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="reg-confirm" className="block text-xs font-semibold text-slate-700">
                  Confirm Password
                </label>
                <input
                  id="reg-confirm"
                  type="password"
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0284C7] focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={busy}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#0B1F3A] py-2.5 text-sm font-semibold text-white hover:bg-[#112D53] disabled:opacity-50"
            >
              <UserPlus className="h-4 w-4" />
              {busy ? 'Creating Account...' : 'Create Student Account'}
            </button>
          </form>
        )}

        {mode === 'forgot' && (
          <form onSubmit={handleForgotPassword} className="mt-6 space-y-4">
            <div>
              <label htmlFor="fp-email" className="block text-xs font-semibold text-slate-700">
                Registered Student Email
              </label>
              <input
                id="fp-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0284C7] focus:outline-none"
              />
            </div>

            {resetStep === 'confirm' && (
              <>
                <div>
                  <label htmlFor="fp-code" className="block text-xs font-semibold text-slate-700">
                    6-Digit Verification Code
                  </label>
                  <input
                    id="fp-code"
                    type="text"
                    required
                    value={resetCode}
                    onChange={(e) => setResetCode(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 font-mono text-sm focus:border-[#0284C7] focus:outline-none"
                  />
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      New Password
                    </label>
                    <input
                      type="password"
                      required
                      minLength={8}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Confirm Password
                    </label>
                    <input
                      type="password"
                      required
                      minLength={8}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={busy}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#0B1F3A] py-2.5 text-sm font-semibold text-white hover:bg-[#112D53] disabled:opacity-50"
            >
              <KeyRound className="h-4 w-4" />
              {busy
                ? 'Processing...'
                : resetStep === 'request'
                ? 'Send Reset Verification Code'
                : 'Confirm Password Reset'}
            </button>
          </form>
        )}

        {mode === 'claim-admin' && (
          <form onSubmit={handleClaimAdmin} className="mt-6 space-y-4">
            <p className="text-xs text-slate-600 leading-relaxed">
              This one-time setup writes your hashed Administrator record to the{' '}
              <code className="font-mono bg-slate-100 px-1 rounded">Admins</code> sheet and locks
              further admin self-registration permanently.
            </p>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Administrator Full Name
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Dr. Samuel Vance"
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">Admin Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@meridianacademy.edu"
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Admin Password (min 8 chars)
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Confirm Password
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={busy}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#0284C7] py-2.5 text-sm font-semibold text-white hover:bg-sky-700 disabled:opacity-50"
            >
              <ShieldCheck className="h-4 w-4" />
              {busy ? 'Creating Administrator...' : 'Claim Initial Admin Account'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
