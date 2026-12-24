import express from 'express';
import {
  addAddress,
  changePassword,
  beginAuthenticatorSetup,
  confirmAuthenticatorSetup,
  completeTwoFactorLogin,
  deleteAddress,
  deleteAccount,
  disableAuthenticator,
  forgotPassword,
  getMe,
  googleAuthCallback,
  login,
  logout,
  registerCustomer,
  resendVerification,
  resetPassword,
  socialLogin,
  startGoogleAuth,
  setDefaultAddress,
  updateProfile,
  verifyEmail,
} from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authLimiter } from '../middleware/rateLimiters.js';

const router = express.Router();

router.post('/register', authLimiter, registerCustomer);
router.post('/login', authLimiter, login);
router.post('/login/two-factor', authLimiter, completeTwoFactorLogin);
router.post('/social', authLimiter, socialLogin);
router.get('/google', authLimiter, startGoogleAuth);
router.get('/google/callback', authLimiter, googleAuthCallback);
router.post('/logout', logout);
router.post('/verify-email', authLimiter, verifyEmail);
router.post('/resend-verification', authLimiter, resendVerification);
router.post('/forgot-password', authLimiter, forgotPassword);
router.post('/reset-password', authLimiter, resetPassword);

router.get('/me', protect, getMe);
router.patch('/profile', protect, updateProfile);
router.patch('/change-password', protect, changePassword);
router.post('/authenticator/setup', protect, beginAuthenticatorSetup);
router.post('/authenticator/confirm', protect, confirmAuthenticatorSetup);
router.post('/authenticator/disable', authLimiter, protect, disableAuthenticator);
router.delete('/account', authLimiter, protect, deleteAccount);

router.post('/addresses', protect, addAddress);
router.patch('/addresses/:addressId/default', protect, setDefaultAddress);
router.delete('/addresses/:addressId', protect, deleteAddress);

export default router;
