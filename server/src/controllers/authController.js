import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import SellerProfile from '../models/SellerProfile.js';
import { emailConfigured, sendAccountEmail, tryVerificationEmail, tryLoginEmail } from '../services/accountEmail.js';
import { clearSessionCookie, parseCookies, setSessionCookie, signAuthToken } from '../middleware/authMiddleware.js';

const providerKeyCache = new Map();

function hashToken(value) {
  return crypto.createHash('sha256').update(String(value)).digest('hex');
}

function generateSixDigitCode() {
  return String(crypto.randomInt(100000, 999999));
}

const BASE32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
function encodeBase32(bytes) {
  let bits = 0; let value = 0; let output = '';
  for (const byte of bytes) {
    value = (value << 8) | byte; bits += 8;
    while (bits >= 5) { output += BASE32[(value >>> (bits - 5)) & 31]; bits -= 5; }
  }
  if (bits) output += BASE32[(value << (5 - bits)) & 31];
  return output;
}
function decodeBase32(text) {
  let bits = 0; let value = 0; const output = [];
  for (const char of text.replace(/=+$/g, '').toUpperCase()) {
    const digit = BASE32.indexOf(char);
    if (digit < 0) throw new Error('Invalid authenticator secret.');
    value = (value << 5) | digit; bits += 5;
    if (bits >= 8) { output.push((value >>> (bits - 8)) & 255); bits -= 8; }
  }
  return Buffer.from(output);
}
function encryptionKey() {
  if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is required to protect authenticator secrets.');
  return crypto.createHash('sha256').update(process.env.JWT_SECRET).digest();
}
function encryptSecret(secret) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', encryptionKey(), iv);
  const encrypted = Buffer.concat([cipher.update(secret, 'utf8'), cipher.final()]);
  return [iv, cipher.getAuthTag(), encrypted].map(part => part.toString('base64url')).join('.');
}
function decryptSecret(value) {
  const [ivText, tagText, encryptedText] = String(value || '').split('.');
  const decipher = crypto.createDecipheriv('aes-256-gcm', encryptionKey(), Buffer.from(ivText, 'base64url'));
  decipher.setAuthTag(Buffer.from(tagText, 'base64url'));
  return Buffer.concat([decipher.update(Buffer.from(encryptedText, 'base64url')), decipher.final()]).toString('utf8');
}
function verifyTotp(secret, suppliedCode) {
  if (!/^\d{6}$/.test(String(suppliedCode || ''))) return false;
  const counter = Math.floor(Date.now() / 30000);
  for (let offset = -1; offset <= 1; offset += 1) {
    const message = Buffer.alloc(8);
    message.writeBigUInt64BE(BigInt(counter + offset));
    const digest = crypto.createHmac('sha1', decodeBase32(secret)).update(message).digest();
    const index = digest[digest.length - 1] & 15;
    const number = (digest.readUInt32BE(index) & 0x7fffffff) % 1000000;
    if (String(number).padStart(6, '0') === String(suppliedCode)) return true;
  }
  return false;
}

function createRecoveryCodes() {
  return Array.from({ length: 8 }, () => crypto.randomBytes(6).toString('hex').toUpperCase());
}

function consumeRecoveryCode(user, suppliedCode) {
  const normalized = String(suppliedCode || '').replace(/[\s-]/g, '').toUpperCase();
  if (!/^[A-F0-9]{12}$/.test(normalized)) return false;
  const suppliedHash = Buffer.from(hashToken(normalized), 'hex');
  const codes = user.twoFactorRecoveryCodeHashes || [];
  const index = codes.findIndex(stored => {
    const storedHash = Buffer.from(stored, 'hex');
    return storedHash.length === suppliedHash.length && crypto.timingSafeEqual(storedHash, suppliedHash);
  });
  if (index < 0) return false;
  codes.splice(index, 1);
  user.twoFactorRecoveryCodeHashes = codes;
  return true;
}

async function verifyProviderIdentity(provider, idToken, nonce) {
  const clientId = provider === 'google' ? process.env.GOOGLE_CLIENT_ID : process.env.APPLE_CLIENT_ID;
  if (!clientId) throw Object.assign(new Error(`${provider === 'google' ? 'Google' : 'Apple'} sign-in is not configured yet.`), { statusCode: 503 });
  const parts = String(idToken || '').split('.');
  if (parts.length !== 3) throw Object.assign(new Error('The identity provider returned an invalid token.'), { statusCode: 401 });
  let header; let claims;
  try {
    header = JSON.parse(Buffer.from(parts[0], 'base64url').toString('utf8'));
    claims = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8'));
  } catch { throw Object.assign(new Error('The identity provider returned an invalid token.'), { statusCode: 401 }); }
  if (header.alg !== 'RS256' || !header.kid) throw Object.assign(new Error('Unsupported identity token signature.'), { statusCode: 401 });
  const now = Math.floor(Date.now() / 1000);
  const issuerOk = provider === 'google'
    ? ['accounts.google.com', 'https://accounts.google.com'].includes(claims.iss)
    : claims.iss === 'https://appleid.apple.com';
  const emailVerified = claims.email_verified === true || claims.email_verified === 'true';
  const expectedNonce = provider === 'apple'
    ? crypto.createHash('sha256').update(String(nonce || '')).digest('hex')
    : String(nonce || '');
  if (!issuerOk || claims.aud !== clientId || !claims.sub || !claims.email || !emailVerified ||
      !claims.exp || claims.exp <= now || !expectedNonce || claims.nonce !== expectedNonce) {
    throw Object.assign(new Error('The provider sign-in could not be verified. Please try again.'), { statusCode: 401 });
  }
  let cached = providerKeyCache.get(provider);
  if (!cached || cached.expiresAt < Date.now() || !cached.keys.some(key => key.kid === header.kid)) {
    const url = provider === 'google' ? 'https://www.googleapis.com/oauth2/v3/certs' : 'https://appleid.apple.com/auth/keys';
    const response = await fetch(url, { signal: AbortSignal.timeout(5000) });
    if (!response.ok) throw Object.assign(new Error('Could not verify the sign-in provider right now.'), { statusCode: 503 });
    const data = await response.json();
    cached = { keys: data.keys || [], expiresAt: Date.now() + 10 * 60 * 1000 };
    providerKeyCache.set(provider, cached);
  }
  const jwk = cached.keys.find(key => key.kid === header.kid && key.kty === 'RSA');
  if (!jwk) throw Object.assign(new Error('The provider signing key was not found.'), { statusCode: 401 });
  const validSignature = crypto.verify('RSA-SHA256', Buffer.from(`${parts[0]}.${parts[1]}`),
    crypto.createPublicKey({ key: jwk, format: 'jwk' }), Buffer.from(parts[2], 'base64url'));
  if (!validSignature) throw Object.assign(new Error('The provider sign-in could not be verified.'), { statusCode: 401 });
  return { email: String(claims.email).trim().toLowerCase(), subject: String(claims.sub) };
}

const GOOGLE_OAUTH_STATE_COOKIE = 'oryvanta_google_oauth_state';
const DEFAULT_GOOGLE_REDIRECT_URI = 'https://oryvanta.store/api/auth/google/callback';
const DEFAULT_CLIENT_URL = 'https://oryvanta.store';

function getClientUrl() {
  if (process.env.CLIENT_URL) return process.env.CLIENT_URL.replace(/\/+$/, '');
  return DEFAULT_CLIENT_URL;
}

function getGoogleRedirectUri() {
  return (process.env.GOOGLE_REDIRECT_URI || DEFAULT_GOOGLE_REDIRECT_URI).trim();
}

function setOAuthStateCookie(res, state) {
  res.cookie(GOOGLE_OAUTH_STATE_COOKIE, state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/api/auth/google/callback',
    maxAge: 10 * 60 * 1000,
  });
}

function clearOAuthStateCookie(res) {
  res.clearCookie(GOOGLE_OAUTH_STATE_COOKIE, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/api/auth/google/callback',
  });
}

function safeEqual(a, b) {
  const bufA = Buffer.from(String(a || ''), 'utf8');
  const bufB = Buffer.from(String(b || ''), 'utf8');
  if (bufA.length === 0 || bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function startGoogleAuth(_req, res) {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    return res.status(503).json({ message: 'Google sign-in is not configured yet.' });
  }

  const state = crypto.randomBytes(32).toString('base64url');
  setOAuthStateCookie(res, state);

  const authUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  authUrl.searchParams.set('client_id', clientId);
  authUrl.searchParams.set('redirect_uri', getGoogleRedirectUri());
  authUrl.searchParams.set('response_type', 'code');
  authUrl.searchParams.set('scope', 'openid email profile');
  authUrl.searchParams.set('state', state);
  authUrl.searchParams.set('prompt', 'select_account');

  return res.redirect(302, authUrl.toString());
}

export async function googleAuthCallback(req, res) {
  const clientUrl = getClientUrl();
  const redirectWithError = (reason) => {
    clearOAuthStateCookie(res);
    return res.redirect(302, `${clientUrl}/account/login?error=${encodeURIComponent(reason)}`);
  };

  try {
    const clientId = process.env.GOOGLE_CLIENT_ID;
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
    if (!clientId || !clientSecret) {
      return redirectWithError('google_not_configured');
    }

    if (req.query.error) {
      return redirectWithError('google_cancelled');
    }

    const code = typeof req.query.code === 'string' ? req.query.code : '';
    const state = typeof req.query.state === 'string' ? req.query.state : '';
    const cookies = parseCookies(req.headers.cookie);
    const expectedState = cookies[GOOGLE_OAUTH_STATE_COOKIE] || '';
    clearOAuthStateCookie(res);

    if (!code || !state || !safeEqual(state, expectedState)) {
      return redirectWithError('invalid_state');
    }

    const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: getGoogleRedirectUri(),
        grant_type: 'authorization_code',
      }),
      signal: AbortSignal.timeout(10000),
    });

    if (!tokenResponse.ok) {
      return redirectWithError('token_exchange_failed');
    }

    const tokenData = await tokenResponse.json();
    const idToken = tokenData.id_token;
    if (!idToken) {
      return redirectWithError('missing_id_token');
    }

    const parts = String(idToken).split('.');
    if (parts.length !== 3) {
      return redirectWithError('invalid_id_token');
    }

    let claims;
    try {
      claims = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8'));
    } catch {
      return redirectWithError('invalid_id_token');
    }

    const now = Math.floor(Date.now() / 1000);
    const issuerOk = ['accounts.google.com', 'https://accounts.google.com'].includes(claims.iss);
    const emailVerified = claims.email_verified === true || claims.email_verified === 'true';
    if (!issuerOk || claims.aud !== clientId || !claims.sub || !claims.email || !emailVerified || !claims.exp || claims.exp <= now) {
      return redirectWithError('unverified_google_account');
    }

    const googleId = String(claims.sub);
    const email = String(claims.email).trim().toLowerCase();
    const displayName = String(claims.name || '').trim();
    const fallbackName = email.split('@')[0].replace(/[._-]+/g, ' ').trim();
    const fullName = (displayName.length >= 2 ? displayName : fallbackName.length >= 2 ? fallbackName : 'ORYVANTA Customer').slice(0, 100);

    let user = await User.findOne({
      $or: [
        { googleId },
        { socialProviders: { $elemMatch: { provider: 'google', subject: googleId } } },
        { email },
      ],
    }).select('+passwordHash');

    if (user) {
      let modified = false;
      if (!user.googleId) {
        user.googleId = googleId;
        modified = true;
      }
      user.socialProviders ||= [];
      if (!user.socialProviders.some((p) => p.provider === 'google' && p.subject === googleId)) {
        user.socialProviders.push({ provider: 'google', subject: googleId });
        modified = true;
      }
      if (!user.isEmailVerified) {
        user.isEmailVerified = true;
        modified = true;
      }
      if (modified) await user.save();
    } else {
      user = await User.create({
        fullName,
        email,
        googleId,
        passwordHash: crypto.randomBytes(32).toString('base64url'),
        role: 'customer',
        isEmailVerified: true,
        socialProviders: [{ provider: 'google', subject: googleId }],
        notifications: [{
          title: 'Account secured',
          message: 'Your Google account is connected to ORYVANTA sign-in.',
          type: 'security',
        }],
      });
    }

    if (user.isSuspended) {
      return redirectWithError('account_suspended');
    }

    const token = signAuthToken(user._id, user.role);
    setSessionCookie(res, token);

    if (process.env.NODE_ENV !== 'development') {
      await tryLoginEmail(user, req);
    }

    return res.redirect(302, clientUrl);
  } catch (err) {
    console.error('Google OAuth callback error:', err.message);
    return redirectWithError('google_auth_failed');
  }
}

export function logout(_req, res) {
  clearSessionCookie(res);
  return res.json({ message: 'Signed out successfully.' });
}

export async function socialLogin(req, res, next) {
  try {
    const provider = String(req.body.provider || '').toLowerCase();
    if (!['google', 'apple'].includes(provider)) return res.status(400).json({ message: 'Choose Google or Apple to continue.' });
    const identity = await verifyProviderIdentity(provider, req.body.idToken, req.body.nonce);
    let user = await User.findOne({ socialProviders: { $elemMatch: { provider, subject: identity.subject } } });
    if (!user) {
      user = await User.findOne({ email: identity.email }).select('+passwordHash');
      if (user) {
        user.socialProviders ||= [];
        user.socialProviders.push({ provider, subject: identity.subject });
        if (!user.isEmailVerified) user.isEmailVerified = true;
        await user.save();
      } else {
        const fallbackName = identity.email.split('@')[0].replace(/[._-]+/g, ' ').trim();
        user = await User.create({
          fullName: fallbackName.length >= 2 ? fallbackName : 'ORYVANTA Customer',
          email: identity.email,
          passwordHash: crypto.randomBytes(32).toString('base64url'),
          role: 'customer',
          isEmailVerified: true,
          socialProviders: [{ provider, subject: identity.subject }],
          notifications: [{ title: 'Account secured', message: `Your ${provider === 'google' ? 'Google' : 'Apple'} account is connected to ORYVANTA sign-in.`, type: 'security' }],
        });
      }
    }
    if (user.isSuspended) return res.status(403).json({ message: 'Your account is currently suspended.' });
    if (user.twoFactorEnabled) {
      const challengeToken = jwt.sign({ sub: user._id, purpose: 'two-factor-login' }, process.env.JWT_SECRET, { expiresIn: '5m' });
      return res.json({ requiresTwoFactor: true, challengeToken });
    }
    if (process.env.NODE_ENV !== 'development') await tryLoginEmail(user, req);
    return res.json({ token: signAuthToken(user._id, user.role), user: sanitizeUser(user) });
  } catch (err) { next(err); }
}

function sanitizeUser(user) {
  return {
    id: user._id,
    fullName: user.fullName,
    email: user.email,
    phone: user.phone,
    country: user.country,
    role: user.role,
    isEmailVerified: user.isEmailVerified,
    twoFactorEnabled: user.twoFactorEnabled,
    addresses: user.addresses || [],
    notifications: user.notifications || [],
    createdAt: user.createdAt,
  };
}

export async function registerCustomer(req, res, next) {
  try {
    const { fullName, email, phone, country, password } = req.body;

    if (!fullName || !email || !password) {
      return res.status(400).json({ message: 'Full name, email, and password are required.' });
    }
    if (String(password).length < 8) {
      return res.status(400).json({ message: 'Password must be at least 8 characters long.' });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({ message: 'An account with this email address already exists.' });
    }

    const verificationCode = generateSixDigitCode();

    const user = await User.create({
      fullName: String(fullName).trim(),
      email: normalizedEmail,
      phone: phone ? String(phone).trim() : '',
      country: country || 'Nigeria',
      passwordHash: password,
      role: 'customer',
      isEmailVerified: false,
      emailVerificationCodeHash: hashToken(verificationCode),
      emailVerificationExpires: new Date(Date.now() + 30 * 60 * 1000),
      notifications: [
        {
          title: 'Welcome to ORYVANTA!',
          message: 'Verify your email address to unlock full order alerts and password recovery.',
          type: 'security',
        },
      ],
    });

    const token = signAuthToken(user._id, user.role);
    const emailDelivery = process.env.NODE_ENV === 'development' ? 'development' : await tryVerificationEmail(normalizedEmail, verificationCode, user.fullName);

    res.status(201).json({
      emailDelivery,
      token,
      user: sanitizeUser(user),
      ...(process.env.NODE_ENV === 'development' && { devVerificationCode: verificationCode }),
    });
  } catch (err) {
    next(err);
  }
}

export async function completeTwoFactorLogin(req, res, next) {
  try {
    const { challengeToken, code } = req.body;
    let decoded;
    try { decoded = jwt.verify(challengeToken || '', process.env.JWT_SECRET); }
    catch { return res.status(401).json({ message: 'Login challenge expired. Sign in again.' }); }
    if (decoded.purpose !== 'two-factor-login') return res.status(401).json({ message: 'Invalid login challenge.' });
    const user = await User.findById(decoded.sub).select('+authenticatorSecretEncrypted +twoFactorRecoveryCodeHashes');
    if (!user || user.isSuspended || !user.twoFactorEnabled || !user.authenticatorSecretEncrypted) {
      return res.status(401).json({ message: 'Two-factor login is unavailable. Sign in again.' });
    }
    const accepted = verifyTotp(decryptSecret(user.authenticatorSecretEncrypted), code) || consumeRecoveryCode(user, code);
    if (!accepted) {
      return res.status(401).json({ message: 'That authenticator code is invalid or expired.' });
    }
    if (/^[A-F0-9\s-]{12,}$/i.test(String(code || ''))) await user.save();
    if (process.env.NODE_ENV !== 'development') await tryLoginEmail(user, req);
    return res.json({ token: signAuthToken(user._id, user.role), user: sanitizeUser(user) });
  } catch (err) { next(err); }
}

export async function beginAuthenticatorSetup(req, res, next) {
  try {
    const secret = encodeBase32(crypto.randomBytes(20));
    req.user.pendingAuthenticatorSecretEncrypted = encryptSecret(secret);
    await req.user.save();
    const label = encodeURIComponent(`ORYVANTA:${req.user.email}`);
    const otpauthUri = `otpauth://totp/${label}?secret=${secret}&issuer=ORYVANTA&algorithm=SHA1&digits=6&period=30`;
    res.json({ secret, otpauthUri });
  } catch (err) { next(err); }
}

export async function confirmAuthenticatorSetup(req, res, next) {
  try {
    const user = await User.findById(req.user._id).select('+pendingAuthenticatorSecretEncrypted');
    if (!user?.pendingAuthenticatorSecretEncrypted) return res.status(400).json({ message: 'Start authenticator setup first.' });
    if (!verifyTotp(decryptSecret(user.pendingAuthenticatorSecretEncrypted), req.body.code)) {
      return res.status(400).json({ message: 'That code did not match. Check your authenticator app and try again.' });
    }
    user.authenticatorSecretEncrypted = user.pendingAuthenticatorSecretEncrypted;
    user.pendingAuthenticatorSecretEncrypted = undefined;
    user.twoFactorEnabled = true;
    const recoveryCodes = createRecoveryCodes();
    user.twoFactorRecoveryCodeHashes = recoveryCodes.map(hashToken);
    await user.save();
    res.json({ user: sanitizeUser(user), recoveryCodes, message: 'Authenticator two-factor authentication is enabled.' });
  } catch (err) { next(err); }
}

export async function disableAuthenticator(req, res, next) {
  try {
    const user = await User.findById(req.user._id).select('+authenticatorSecretEncrypted +twoFactorRecoveryCodeHashes');
    if (!user?.twoFactorEnabled || !user.authenticatorSecretEncrypted) return res.status(400).json({ message: 'Authenticator two-factor authentication is not enabled.' });
    const accepted = verifyTotp(decryptSecret(user.authenticatorSecretEncrypted), req.body.code) || consumeRecoveryCode(user, req.body.code);
    if (!accepted) {
      return res.status(400).json({ message: 'That authenticator code is invalid or expired.' });
    }
    user.twoFactorEnabled = false;
    user.authenticatorSecretEncrypted = undefined;
    user.pendingAuthenticatorSecretEncrypted = undefined;
    user.twoFactorRecoveryCodeHashes = [];
    await user.save();
    res.json({ user: sanitizeUser(user), message: 'Authenticator two-factor authentication is disabled.' });
  } catch (err) { next(err); }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const user = await User.findOne({ email: String(email).trim().toLowerCase() }).select(
      '+passwordHash'
    );
    if (!user || !(await user.comparePassword(password))) {
      if (user?.isEmailVerified && !user.isSuspended && emailConfigured()) {
        const cutoff = new Date(Date.now() - 30 * 60 * 1000);
        const claim = await User.updateOne(
          { _id: user._id, $or: [{ lastFailedLoginAlertAt: { $exists: false } }, { lastFailedLoginAlertAt: { $lt: cutoff } }] },
          { $set: { lastFailedLoginAlertAt: new Date() } }
        ).catch(() => null);
        if (claim?.modifiedCount) await tryLoginEmail(user, req, true);
      }
      return res.status(401).json({ message: 'Invalid email address or password.' });
    }
    if (user.isSuspended) {
      return res.status(403).json({ message: 'Your account is currently suspended.' });
    }

    if (user.twoFactorEnabled) {
      const challengeToken = jwt.sign({ sub: user._id, purpose: 'two-factor-login' }, process.env.JWT_SECRET, { expiresIn: '5m' });
      return res.json({ requiresTwoFactor: true, challengeToken });
    }
    const token = signAuthToken(user._id, user.role);
    if (process.env.NODE_ENV !== 'development') await tryLoginEmail(user, req);
    res.json({ token, user: sanitizeUser(user) });
  } catch (err) {
    next(err);
  }
}

export async function verifyEmail(req, res, next) {
  try {
    const { email, code } = req.body;
    if (!email || !code) {
      return res.status(400).json({ message: 'Email and 6-digit verification code are required.' });
    }

    const user = await User.findOne({ email: String(email).trim().toLowerCase() }).select(
      '+emailVerificationCodeHash +emailVerificationExpires'
    );

    if (
      !user ||
      user.isEmailVerified ||
      !user.emailVerificationCodeHash ||
      user.emailVerificationCodeHash !== hashToken(code.trim()) ||
      user.emailVerificationExpires < new Date()
    ) {
      return res.status(400).json({ message: 'Invalid or expired verification code.' });
    }

    user.isEmailVerified = true;
    user.emailVerificationCodeHash = undefined;
    user.emailVerificationExpires = undefined;
    await user.save();

    if (process.env.NODE_ENV !== 'development' && emailConfigured()) {
      try {
        await sendAccountEmail(user.email, 'Welcome to ORYVANTA',
          'Your email is verified and your account is ready. Explore products, track orders and manage your account from your dashboard.',
          { kind: 'welcome', name: user.fullName });
      } catch { /* Verification remains successful if the welcome email fails. */ }
    }
    res.json({ message: 'Email verified successfully.', user: sanitizeUser(user) });
  } catch (err) {
    next(err);
  }
}

export async function resendVerification(req, res, next) {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const development = process.env.NODE_ENV === 'development';
    if (!development && !emailConfigured()) return res.status(503).json({ message: 'Email delivery is not configured yet. Contact support.' });
    const user = await User.findOne({ email });
    if (!user || user.isEmailVerified) return res.json({ message: 'If verification is needed, a code will be sent.' });
    const code = generateSixDigitCode();
    user.emailVerificationCodeHash = hashToken(code);
    user.emailVerificationExpires = new Date(Date.now() + 30 * 60 * 1000);
    await user.save();
    if (!development && await tryVerificationEmail(email, code, user.fullName) !== 'sent') {
      return res.status(503).json({ message: 'Email delivery failed. Please try again later.' });
    }
    res.json({ message: 'Verification code sent.', ...(development && { devVerificationCode: code }) });
  } catch (err) { next(err); }
}

export async function forgotPassword(req, res, next) {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const development = process.env.NODE_ENV === 'development';
    if (!development && !emailConfigured()) return res.status(503).json({ message: 'Email delivery is not configured yet. Contact support.' });
    const user = await User.findOne({ email });
    if (!user) return res.json({ message: 'If an account exists, a reset token will be sent.' });
    const token = crypto.randomBytes(24).toString('hex');
    user.passwordResetTokenHash = hashToken(token);
    user.passwordResetExpires = new Date(Date.now() + 30 * 60 * 1000);
    await user.save();
    if (!development) {
      try {
        await sendAccountEmail(email, 'Reset your ORYVANTA password',
          'Your password reset token is ' + token + '. It expires in 30 minutes.');
      } catch {
        return res.status(503).json({ message: 'Email delivery failed. Please try again later.' });
      }
    }
    res.json({ message: 'If an account exists, a reset token will be sent.', ...(development && { devResetToken: token }) });
  } catch (err) { next(err); }
}

export async function resetPassword(req, res, next) {
  try {
    const { email, token, newPassword } = req.body;
    if (!email || !token || !newPassword || String(newPassword).length < 8) {
      return res
        .status(400)
        .json({ message: 'Valid email, reset token, and 8+ character password are required.' });
    }

    const user = await User.findOne({ email: String(email).trim().toLowerCase() }).select(
      '+passwordResetTokenHash +passwordResetExpires'
    );

    if (
      !user ||
      !user.passwordResetTokenHash ||
      user.passwordResetTokenHash !== hashToken(token.trim()) ||
      user.passwordResetExpires < new Date()
    ) {
      return res.status(400).json({ message: 'Invalid or expired password reset token.' });
    }

    user.passwordHash = newPassword;
    user.passwordResetTokenHash = undefined;
    user.passwordResetExpires = undefined;
    await user.save();

    res.json({ message: 'Password updated successfully.' });
  } catch (err) {
    next(err);
  }
}

export async function getMe(req, res) {
  res.json({ user: sanitizeUser(req.user) });
}

export async function deleteAccount(req, res, next) {
  try {
    const { password, confirmation } = req.body;
    if (typeof password !== 'string' || !password || confirmation !== 'DELETE') {
      return res.status(400).json({ message: 'Enter your password and type DELETE to confirm.' });
    }
    const user = await User.findById(req.user._id).select('+passwordHash');
    if (!user || !(await user.comparePassword(password))) {
      return res.status(400).json({ message: 'Incorrect password.' });
    }
    if (await SellerProfile.exists({ user: user._id })) {
      return res.status(409).json({ message: 'Seller accounts require support to close outstanding store records.' });
    }
    await User.deleteOne({ _id: user._id });
    res.json({ message: 'Account deleted. You can register again with the same email.' });
  } catch (err) { next(err); }
}

export async function updateProfile(req, res, next) {
  try {
    const { fullName, phone, country } = req.body;
    if (fullName !== undefined) req.user.fullName = String(fullName).trim();
    if (phone !== undefined) req.user.phone = String(phone).trim();
    if (country !== undefined) req.user.country = String(country).trim();
    await req.user.save();
    res.json({ user: sanitizeUser(req.user) });
  } catch (err) {
    next(err);
  }
}

export async function changePassword(req, res, next) {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!newPassword || String(newPassword).length < 8) {
      return res.status(400).json({ message: 'New password must be at least 8 characters.' });
    }

    const userWithPass = await User.findById(req.user._id).select('+passwordHash');
    if (!(await userWithPass.comparePassword(currentPassword))) {
      return res.status(400).json({ message: 'Current password is incorrect.' });
    }

    userWithPass.passwordHash = newPassword;
    await userWithPass.save();
    res.json({ message: 'Password changed successfully.' });
  } catch (err) {
    next(err);
  }
}

export async function addAddress(req, res, next) {
  try {
    const address = req.body;
    const isDefault = req.user.addresses.length === 0 ? true : Boolean(address.isDefault);
    if (isDefault) {
      req.user.addresses.forEach((a) => {
        a.isDefault = false;
      });
    }
    req.user.addresses.unshift({ ...address, isDefault });
    await req.user.save();
    res.status(201).json({ user: sanitizeUser(req.user) });
  } catch (err) {
    next(err);
  }
}

export async function setDefaultAddress(req, res, next) {
  try {
    const { addressId } = req.params;
    req.user.addresses.forEach((a) => {
      a.isDefault = String(a._id) === addressId;
    });
    await req.user.save();
    res.json({ user: sanitizeUser(req.user) });
  } catch (err) {
    next(err);
  }
}

export async function deleteAddress(req, res, next) {
  try {
    const { addressId } = req.params;
    req.user.addresses = req.user.addresses.filter((a) => String(a._id) !== addressId);
    if (req.user.addresses.length > 0 && !req.user.addresses.some((a) => a.isDefault)) {
      req.user.addresses[0].isDefault = true;
    }
    await req.user.save();
    res.json({ user: sanitizeUser(req.user) });
  } catch (err) {
    next(err);
  }
}
