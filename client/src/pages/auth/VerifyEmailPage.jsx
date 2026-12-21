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
    await resendVerificationCode(targetEmail);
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
    setTimeout(() => navigate('/account', { replace: true }), 1200);
  };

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
          We sent a 6-digit verification code to{' '}
          <span className="font-semibold text-[#0B1A33]">{targetEmail || 'your email'}</span>.
        </p>
      </div>

      {/* Development mode verification code preview */}
      {pendingVerification?.code && !verified && (
        <div className="mb-5 rounded-xl border border-blue-200 bg-blue-50/70 p-3.5 text-xs text-slate-700">
          <span className="font-bold text-[#0B1A33]">Development Preview Code:</span>{' '}
          <code className="rounded bg-white px-2 py-0.5 font-mono font-bold text-blue-700">
            {pendingVerification.code}
          </code>
          <p className="mt-1 text-[11px] text-slate-500">
            In production (Phase 6+), this code is emailed securely via transactional SMTP.
          </p>
        </div>
      )}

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
