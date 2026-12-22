const STORE_URL = 'https://oryvanta-web.vercel.app';
const LOGO_URL = STORE_URL + '/oryvanta-email-logo.png';

export function emailConfigured() {
  return Boolean(process.env.RESEND_API_KEY && process.env.RESEND_FROM);
}

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[character]);
}

function safeHeader(value, fallback = 'Unavailable') {
  return String(value || fallback).replace(/[\r\n]/g, '').slice(0, 150);
}

export function loginDetails(req) {
  const agent = safeHeader(req.get('user-agent'), '');
  const browser = /Edg\//.test(agent) ? 'Edge' : /Firefox\//.test(agent) ? 'Firefox'
    : /Chrome\//.test(agent) ? 'Chrome' : /Safari\//.test(agent) ? 'Safari' : 'Unknown browser';
  const os = /Android/.test(agent) ? 'Android' : /iPhone|iPad/.test(agent) ? 'iOS'
    : /Windows/.test(agent) ? 'Windows' : /Mac OS/.test(agent) ? 'macOS'
    : /Linux/.test(agent) ? 'Linux' : 'Unknown device';
  const decode = value => {
    try { return decodeURIComponent(safeHeader(value, '')); } catch { return ''; }
  };
  const hosted = process.env.VERCEL === '1';
  const city = hosted ? decode(req.get('x-vercel-ip-city')) : '';
  const country = hosted ? decode(req.get('x-vercel-ip-country')) : '';
  const ip = hosted ? safeHeader(req.get('x-vercel-forwarded-for')?.split(',')[0]?.trim()) : 'Unavailable';
  return {
    time: new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' }).format(new Date()) + ' UTC',
    device: browser + ' on ' + os,
    location: [city, country].filter(Boolean).join(', ') || 'Unavailable',
    ip
  };
}

export function accountEmailHtml(subject, message, options = {}) {
  const { name, code, details, kind = 'account' } = options;
  const labels = { verify: 'ACCOUNT VERIFICATION', login: 'ACCOUNT SECURITY', attempt: 'SIGN-IN ALERT', welcome: 'WELCOME TO ORYVANTA', reset: 'PASSWORD SECURITY' };
  const detailRows = details ? Object.entries(details).map(([key, value]) =>
    `<tr><td style="padding:10px 12px;color:#64748b;font-size:13px;border-bottom:1px solid #e2e8f0">${escapeHtml(key)}</td><td style="padding:10px 12px;color:#0b1a33;font-size:14px;font-weight:bold;border-bottom:1px solid #e2e8f0">${escapeHtml(value)}</td></tr>`
  ).join('') : '';
  return `<!doctype html><html lang="en"><body style="margin:0;background:#edf2f8;font-family:Arial,Helvetica,sans-serif;color:#0b1a33">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#edf2f8"><tr><td align="center" style="padding:32px 12px">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:580px;background:#fff;border:1px solid #dbe4f0;border-radius:16px;overflow:hidden">
  <tr><td style="background:#0b1a33;padding:24px 28px;border-bottom:4px solid #2563eb">
  <table role="presentation" cellspacing="0" cellpadding="0"><tr><td style="padding-right:12px"><img src="${LOGO_URL}" width="46" height="46" alt="ORYVANTA logo" style="display:block;border:0"></td>
  <td style="font-size:25px;font-weight:800;color:#fff;letter-spacing:-1px">ORY<span style="color:#60a5fa">VANTA</span><br><span style="font-size:10px;letter-spacing:2px;color:#bfdbfe">SHOP MORE. LIVE BETTER.</span></td></tr></table></td></tr>
  <tr><td style="padding:30px 28px 26px">
  <p style="margin:0 0 10px;font-size:11px;font-weight:bold;letter-spacing:2px;color:#1d4ed8">${labels[kind] || 'ACCOUNT UPDATE'}</p>
  <h1 style="margin:0 0 18px;font-size:27px;line-height:1.2;color:#0b1a33">${escapeHtml(subject)}</h1>
  ${name ? `<p style="margin:0 0 10px;font-size:16px;font-weight:bold">Hi ${escapeHtml(name)},</p>` : ''}
  <p style="margin:0 0 18px;font-size:16px;line-height:1.6;color:#334155">${escapeHtml(message)}</p>
  ${code ? `<table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td align="center" style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:10px;padding:20px;font-size:32px;letter-spacing:7px;font-weight:bold;color:#1d4ed8">${escapeHtml(code)}</td></tr></table><p style="font-size:13px;color:#64748b">This code expires in 30 minutes. Keep it private.</p>` : ''}
  ${details ? `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px">${detailRows}</table>` : ''}
  ${kind === 'login' || kind === 'attempt' ? '<p style="font-size:15px;line-height:1.6;color:#334155">If this was not you, change your password immediately and review your account activity.</p>' : ''}
  ${kind === 'welcome' || kind === 'login' ? `<a href="${STORE_URL}/account" style="display:inline-block;background:#1d4ed8;color:#fff;text-decoration:none;border-radius:8px;padding:13px 20px;font-weight:bold">Open your account →</a>` : ''}
  ${kind === 'attempt' ? `<a href="${STORE_URL}/account/forgot-password" style="display:inline-block;background:#1d4ed8;color:#fff;text-decoration:none;border-radius:8px;padding:13px 20px;font-weight:bold">Reset password →</a>` : ''}
  </td></tr><tr><td style="padding:18px 28px;background:#f8fafc;border-top:1px solid #e2e8f0;font-size:12px;line-height:1.6;color:#64748b">ORYVANTA Account Security<br>For your safety, never share verification codes or passwords.</td></tr>
  </table></td></tr></table></body></html>`;
}

export async function sendAccountEmail(to, subject, message, options = {}) {
  if (!emailConfigured()) throw new Error('Email delivery is not configured.');
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + process.env.RESEND_API_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: process.env.RESEND_FROM, to: [to], subject,
      text: (options.name ? 'Hi ' + options.name + ',\n\n' : '') + message
        + (options.details ? '\n' + Object.entries(options.details).map(([k, v]) => k + ': ' + v).join('\n') : '')
        + (options.code ? '\nCode: ' + options.code : '')
        + (options.kind === 'login' || options.kind === 'attempt' ? '\nIf this was not you, reset your password: ' + STORE_URL + '/account/forgot-password' : ''),
      html: accountEmailHtml(subject, message, options) }),
    signal: AbortSignal.timeout(10000)
  });
  if (!response.ok) throw new Error('Email delivery failed.');
}

export async function tryVerificationEmail(email, code, name) {
  try {
    await sendAccountEmail(email, 'Please verify your account',
      'Before you continue to ORYVANTA, verify your email address using the code below.', { kind: 'verify', code, name });
    return 'sent';
  } catch { return 'unavailable'; }
}

export async function tryLoginEmail(user, req, failed = false) {
  if (!emailConfigured()) return;
  const details = loginDetails(req);
  try {
    await sendAccountEmail(user.email, failed ? 'Sign-in attempt detected' : 'Welcome back to ORYVANTA',
      failed ? 'A sign-in attempt to your account was unsuccessful. Here are the details.'
        : 'You have signed in successfully. Discover products, track orders and manage your account from your dashboard.',
      { kind: failed ? 'attempt' : 'login', name: user.fullName, details: {
        'Account': user.email, 'When': details.time, 'Device': details.device,
        'Approximate location': details.location, 'IP address': details.ip
      } });
  } catch { /* Email delivery must not prevent sign-in. */ }
}
