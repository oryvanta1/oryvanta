import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, CheckCircle2, MailCheck, RefreshCw } from 'lucide-react';
import AuthLayout from '../../components/auth/AuthLayout';
import { useAuth } from '../../context/AuthContext';

export default function VerifyEmailPage() {
  const { user, pendingVerification, resendVerificationCode, verifyEmailCode } = useAuth();
  const navigate = useNavigate();

  const targetEmail = pendingVerification?.email || user?.email || '';
  const [codeInput, setCodeInput] = useState('');
  const [error, setError] = useState('');
  const [verified, setVerified] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const handleResend = async () => {
    if (!targetEmail || cooldown > 0) return;
    const result = await resendVerificationCode(targetEmail);
    if (!result.ok) { setError(result.error); return; }
    setCooldown(30);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const result = await verifyEmailCode(targetEmail, codeInput);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setVerified(true);
  };

  if (verified) return (
    <AuthLayout title="Account verified" subtitle="Your ORYVANTA account is ready.">
      <div className="rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50 to-white p-6 text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#0B1A33] text-blue-300 shadow-lg">
          <CheckCircle2 className="h-9 w-9" />
        </div>
        <p className="mb-2 text-xs font-bold tracking-[0.2em] text-blue-700">VERIFICATION COMPLETE</p>
        <h2 className="font-display text-2xl font-extrabold text-[#0B1A33]">Welcome to ORYVANTA</h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          Your email address has been verified. Explore products, track orders and manage your account.
        </p>
        <button type="button" onClick={() => navigate('/account', { replace: true })}
          className="mt-5 w-full rounded-xl bg-[#1D4ED8] py-3 text-sm font-bold text-white hover:bg-blue-800">
          Open my account
        </button>
      </div>
    </AuthLayout>
  );

  return (
    <AuthLayout
      title="Verify your email address"
      subtitle="Email verification secures your orders, notifications, and password recovery."
    >
      <div className="mb-6">
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
          <MailCheck className="h-6 w-6" />
        </div>
        <h2 className="font-display text-2xl font-extrabold text-[#0B1A33]">
          Check Your Inbox
        </h2>
        <p className="mt-1 text-xs text-slate-600">
          {pendingVerification?.delivery === 'unavailable' ? 'Email delivery is not configured yet. Once configured, request a new code for ' : 'Enter the 6-digit verification code sent to '}
          <span className="font-semibold text-[#0B1A33]">{targetEmail || 'your email'}</span>.
        </p>
      </div>

      {verified ? (
        <div className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-800">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
          <span>Email verified! Redirecting to your account dashboard...</span>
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
              6-Digit Verification Code
            </label>
            <input
              type="text"
              maxLength={6}
              required
              value={codeInput}
              onChange={(e) => setCodeInput(e.target.value.replace(/\D/g, ''))}
              placeholder="Enter 6-digit code"
              className="w-full rounded-xl border border-slate-300 px-4 py-3 text-center font-mono text-lg font-bold tracking-[0.4em] text-[#0B1A33] focus:border-blue-600 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-[#0B1A33] py-3 text-sm font-bold text-white transition-colors hover:bg-[#1D4ED8]"
          >
            Verify Email Address
          </button>

          <button
            type="button"
            disabled={cooldown > 0 || !targetEmail}
            onClick={handleResend}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            {cooldown > 0 ? `Resend code in ${cooldown}s` : 'Resend verification code'}
          </button>
        </form>
      )}
    </AuthLayout>
  );
}
