import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { API_BASE_URL } from '../../services/api';

const APPLE_CLIENT_ID = import.meta.env.VITE_APPLE_CLIENT_ID;

function createNonce() {
  const bytes = new Uint8Array(32);
  window.crypto.getRandomValues(bytes);
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function loadScript(id, source) {
  const current = document.getElementById(id);
  if (current) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.id = id;
    script.src = source;
    script.async = true;
    script.onload = resolve;
    script.onerror = () => reject(new Error('The sign-in option could not be loaded. Please try again.'));
    document.head.appendChild(script);
  });
}

export default function SocialAuthButtons({ mode = 'signin', onTwoFactorRequired }) {
  const navigate = useNavigate();
  const { socialLogin } = useAuth();
  const appleNonceRef = useRef('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const isAndroid = typeof navigator !== 'undefined' &&
    (/Android/i.test(navigator.userAgent) || navigator.userAgentData?.platform === 'Android');
  const showApple = !isAndroid;

  const finishProviderSignIn = async (provider, idToken, nonce) => {
    setError('');
    setBusy(true);
    const result = await socialLogin(provider, idToken, nonce);
    setBusy(false);
    if (!result.ok) {
      setError(result.error || 'Sign-in could not be completed. Please try again.');
      return;
    }
    if (result.requiresTwoFactor) {
      if (onTwoFactorRequired) onTwoFactorRequired(result.challengeToken);
      else navigate('/account/login', { replace: true, state: { challengeToken: result.challengeToken, from: '/account' } });
      return;
    }
    navigate(result.user?.role === 'seller' ? '/seller/dashboard' : result.user?.role === 'admin' ? '/admin/approvals' : '/account', { replace: true });
  };

  const handleGoogleRedirect = () => {
    if (busy) return;
    setError('');
    setBusy(true);
    window.location.assign(`${API_BASE_URL}/auth/google`);
  };

  const handleApple = async () => {
    if (!APPLE_CLIENT_ID || busy) return;
    setError('');
    setBusy(true);
    try {
      await loadScript('oryvanta-apple-identity', 'https://appleid.cdn-apple.com/appleauth/static/jsapi/appleid/1/en_US/appleid.auth.js');
      const rawNonce = createNonce();
      const digest = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(rawNonce));
      const appleNonce = Array.from(new Uint8Array(digest), value => value.toString(16).padStart(2, '0')).join('');
      appleNonceRef.current = rawNonce;
      window.AppleID.auth.init({
        clientId: APPLE_CLIENT_ID,
        scope: 'name email',
        redirectURI: `${window.location.origin}/account/login`,
        state: rawNonce,
        nonce: appleNonce,
        usePopup: true,
      });
      const response = await window.AppleID.auth.signIn();
      const token = response?.authorization?.id_token;
      if (!token) throw new Error('Apple did not return a sign-in token. Please try again.');
      setBusy(false);
      await finishProviderSignIn('apple', token, appleNonceRef.current);
    } catch (appleError) {
      setBusy(false);
      if (appleError?.error !== 'popup_closed_by_user') setError(appleError.message || 'Apple sign-in could not be completed.');
    }
  };

  return (
    <div className="mb-5">
      <div className={`grid gap-2.5 ${showApple ? 'sm:grid-cols-2' : 'sm:grid-cols-1'}`}>
        <button
          type="button"
          onClick={handleGoogleRedirect}
          disabled={busy}
          className="flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
        >
          <svg aria-hidden="true" className="h-4 w-4 shrink-0" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z" />
            <path fill="#34A853" d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.1.74-2.51 1.18-4.22 1.18-3.24 0-5.99-2.19-6.97-5.13H1.02v3.14C3.05 21.2 7.21 24 12 24Z" />
            <path fill="#FBBC05" d="M5.03 14.04A7.19 7.19 0 0 1 4.65 12c0-.71.13-1.4.38-2.04V6.82H1.02A11.98 11.98 0 0 0 0 12c0 1.94.46 3.77 1.02 5.18l4.01-3.14Z" />
            <path fill="#EA4335" d="M12 4.75c1.79 0 3.4.62 4.67 1.83l3.5-3.5C18.08 1.19 15.3 0 12 0 7.21 0 3.05 2.8 1.02 6.82l4.01 3.14C6.01 6.94 8.76 4.75 12 4.75Z" />
          </svg>
          {busy ? 'Redirecting…' : mode === 'signup' ? 'Sign up with Google' : 'Continue with Google'}
        </button>
        {showApple && (
          APPLE_CLIENT_ID ? (
            <button type="button" onClick={handleApple} disabled={busy}
              className="flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#101114] px-4 text-xs font-semibold text-white transition hover:bg-black disabled:opacity-60">
              <span aria-hidden="true" className="text-base leading-none"></span>
              {busy ? 'Connecting…' : mode === 'signup' ? 'Sign up with Apple' : 'Continue with Apple'}
            </button>
          ) : (
            <button type="button" disabled title="Add VITE_APPLE_CLIENT_ID to enable Apple sign-in"
              className="flex min-h-11 items-center justify-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-4 text-xs font-semibold text-slate-400">
              <span aria-hidden="true" className="text-base leading-none"></span> Apple sign-in · setup required
            </button>
          )
        )}
      </div>
      {error && <p role="alert" className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">{error}</p>}
      <div className="relative my-5 text-center">
        <span className="relative z-10 bg-white px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">or use your email</span>
        <span aria-hidden="true" className="absolute left-0 right-0 top-1/2 border-t border-slate-200" />
      </div>
    </div>
  );
}
