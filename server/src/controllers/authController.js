import crypto from 'crypto';
import User from '../models/User.js';
import SellerProfile from '../models/SellerProfile.js';
import { emailConfigured, sendAccountEmail, tryVerificationEmail, tryLoginEmail } from '../services/accountEmail.js';
import { signAuthToken } from '../middleware/authMiddleware.js';

function hashToken(value) {
  return crypto.createHash('sha256').update(String(value)).digest('hex');
}

function generateSixDigitCode() {
  return String(crypto.randomInt(100000, 999999));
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
    const { fullName, phone, country, twoFactorEnabled } = req.body;
    if (fullName !== undefined) req.user.fullName = String(fullName).trim();
    if (phone !== undefined) req.user.phone = String(phone).trim();
    if (country !== undefined) req.user.country = String(country).trim();
    if (typeof twoFactorEnabled === 'boolean') req.user.twoFactorEnabled = twoFactorEnabled;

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
