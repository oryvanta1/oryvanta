import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowRight, CheckCircle2, KeyRound, Mail } from 'lucide-react';
import AuthLayout from '../../components/auth/AuthLayout';
import { useAuth } from '../../context/AuthContext';

export default function ForgotPasswordPage() {
  const { requestPasswordReset } = useAuth();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [resetInfo, setResetInfo] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const result = await requestPasswordReset(email);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setResetInfo({ email: email.trim().toLowerCase(), token: result.resetToken });
  };

  return (
    <AuthLayout
      title="Reset your ORYVANTA password"
      subtitle="Enter your registered customer email address and we will issue a secure password reset token."
      footer={
        <p className="text-center text-xs text-slate-600">
          Remembered your password?{' '}
          <Link to="/account/login" className="font-bold text-blue-700 hover:underline">
            Back to Sign In
          </Link>
        </p>
      }
    >
      <div className="mb-6">
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
          <KeyRound className="h-6 w-6" />
        </div>
        <h2 className="font-display text-2xl font-extrabold text-[#0B1A33]">Forgot Password</h2>
        <p className="mt-1 text-xs text-slate-500">
          We&apos;ll help you recover access safely without compromising your orders or saved data.
        </p>
      </div>

      {resetInfo ? (
        <div className="space-y-4">
          <div className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-900">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
            <div>
              <p className="font-bold">Password reset token generated!</p>
              <p className="mt-1">
                In development mode, use token{' '}
                <code className="rounded bg-white px-2 py-0.5 font-mono font-bold text-blue-700">
                  {resetInfo.token}
                </code>{' '}
                for <strong>{resetInfo.email}</strong>.
              </p>
            </div>
          </div>

          <Link
            to={`/account/reset-password?email=${encodeURIComponent(resetInfo.email)}&token=${encodeURIComponent(resetInfo.token)}`}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] py-3 text-sm font-bold text-white hover:bg-[#0B1A33]"
          >
            Continue to Reset Password
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Registered Email Address
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="chidi@oryvanta.com"
                className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-4 text-sm focus:border-blue-600 focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-[#0B1A33] py-3 text-sm font-bold text-white transition-colors hover:bg-[#1D4ED8]"
          >
            Send Reset Token
          </button>
        </form>
      )}
    </AuthLayout>
  );
}
