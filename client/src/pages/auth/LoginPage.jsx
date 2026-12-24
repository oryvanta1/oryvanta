import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight, Eye, EyeOff, Lock, Mail } from 'lucide-react';
import AuthLayout from '../../components/auth/AuthLayout';
import SocialAuthButtons from '../../components/auth/SocialAuthButtons';
import { useAuth } from '../../context/AuthContext';

export default function LoginPage() {
  const { loginCustomer, completeTwoFactorLogin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || '/account';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [challengeToken, setChallengeToken] = useState(location.state?.challengeToken || '');
  const [authenticatorCode, setAuthenticatorCode] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const result = challengeToken
        ? await completeTwoFactorLogin(challengeToken, authenticatorCode)
        : await loginCustomer({ email, password });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      if (result.requiresTwoFactor) {
        setChallengeToken(result.challengeToken);
        setPassword('');
        setError('');
        return;
      }
      navigate(result.user?.role === 'seller' ? '/seller/dashboard' : result.user?.role === 'admin' ? '/admin/approvals' : from, { replace: true });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Welcome back to ORYVANTA"
      subtitle="Sign in to track your orders, manage delivery addresses, and checkout seamlessly across verified sellers."
      footer={
        <p className="text-center text-xs text-slate-600">
          New to ORYVANTA?{' '}
          <Link to="/account/register" className="font-bold text-blue-700 hover:underline">
            Create a customer account
          </Link>
        </p>
      }
    >
      <div className="mb-6">
        <h2 className="font-display text-2xl font-extrabold text-[#0B1A33]">{challengeToken ? 'Verify it’s you' : 'Customer Sign In'}</h2>
        <p className="mt-1 text-xs text-slate-500">
          {challengeToken ? 'Enter the 6-digit code from your authenticator app to finish signing in.' : 'Enter your email and password to access your customer dashboard.'}
        </p>
      </div>

      {error && (
        <div className="mb-4 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {!challengeToken && <SocialAuthButtons mode="signin" onTwoFactorRequired={token => { setChallengeToken(token); setAuthenticatorCode(''); }} />}

      <form onSubmit={handleSubmit} className="space-y-4">
        {challengeToken ? (
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">Authenticator or recovery code</label>
            <input type="text" inputMode="text" autoComplete="one-time-code" maxLength={12} required
              value={authenticatorCode} onChange={event => setAuthenticatorCode(event.target.value.replace(/[^a-f0-9]/gi, '').slice(0, 12).toUpperCase())}
              placeholder="6-digit code" className="w-full rounded-xl border border-slate-300 px-3.5 py-3 text-center text-lg tracking-[0.2em] focus:border-blue-600 focus:outline-none focus:ring-4 focus:ring-blue-600/10" />
            <p className="mt-1 text-[11px] text-slate-500">Use the current 6-digit app code or a saved one-time recovery code.</p>
          </div>
        ) : <>
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-700">Email Address</label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-4 focus:ring-blue-600/10"
            />
          </div>
        </div>
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label className="text-xs font-semibold text-slate-700">Password</label>
            <Link
              to="/account/forgot-password"
              className="text-xs font-semibold text-blue-700 hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type={showPassword ? 'text' : 'password'}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-11 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-4 focus:ring-blue-600/10"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>
        </>}

        <button
          type="submit"
          disabled={submitting}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0B1A33] py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#1D4ED8] disabled:opacity-60"
        >
          <span>{submitting ? 'Please wait...' : challengeToken ? 'Verify and Sign In' : 'Sign In'}</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </form>
    </AuthLayout>
  );
}
