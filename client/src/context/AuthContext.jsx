import React, { createContext, useContext, useEffect, useState } from 'react';
import { apiRequest, getAuthToken, setAuthToken } from '../services/api';

const AuthContext = createContext(null);

const STORAGE_USERS_KEY = 'oryvanta_dev_customers_v1';
const STORAGE_SESSION_KEY = 'oryvanta_dev_session_v1';

const DEFAULT_SAMPLE_CUSTOMER = {
  id: 'cust-demo-1',
  role: 'customer',
  fullName: 'Chidi Okonkwo',
  email: 'chidi@oryvanta.com',
  phone: '+234 803 456 7890',
  country: 'Nigeria',
  passwordHash: 'Oryvanta123!',
  isEmailVerified: true,
  twoFactorEnabled: false,
  createdAt: '2026-10-12T09:00:00Z',
  addresses: [
    {
      id: 'addr-1',
      label: 'Home (Lekki Phase 1)',
      recipientName: 'Chidi Okonkwo',
      phone: '+234 803 456 7890',
      street: '14 Admiralty Way, Lekki Phase 1',
      city: 'Lagos',
      state: 'Lagos State',
      country: 'Nigeria',
      postalCode: '106104',
      isDefault: true,
    },
  ],
  orders: [],
  notifications: [
    {
      id: 'notif-1',
      title: 'Welcome to ORYVANTA',
      message: 'Your customer account is active and protected.',
      time: 'Today',
      read: false,
      type: 'security',
    },
  ],
};

function readStoredUsers() {
  try {
    const raw = localStorage.getItem(STORAGE_USERS_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_USERS_KEY, JSON.stringify([DEFAULT_SAMPLE_CUSTOMER]));
      return [DEFAULT_SAMPLE_CUSTOMER];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : [DEFAULT_SAMPLE_CUSTOMER];
  } catch {
    return [DEFAULT_SAMPLE_CUSTOMER];
  }
}

function generateSixDigitCode() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

export function AuthProvider({ children }) {
  const [users, setUsers] = useState(() => readStoredUsers());
  const [apiUser, setApiUser] = useState(null);
  const [currentUserId, setCurrentUserId] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_SESSION_KEY) || null;
    } catch {
      return null;
    }
  });
  const [pendingVerification, setPendingVerification] = useState(null);
  const [pendingReset, setPendingReset] = useState(null);

  const localUser = users.find((u) => u.id === currentUserId) || null;
  const user = apiUser || localUser;

  useEffect(() => {
    localStorage.setItem(STORAGE_USERS_KEY, JSON.stringify(users));
  }, [users]);

  // Hydrate authenticated JWT session from backend when available
  useEffect(() => {
    const token = getAuthToken();
    if (!token) return;
    apiRequest('/auth/me')
      .then((data) => {
        if (data?.user) {
          setApiUser({
            ...data.user,
            orders: data.user.orders || [],
            notifications: data.user.notifications || [],
          });
        }
      })
      .catch((err) => {
        if (err.status === 401) {
          setAuthToken(null);
        }
      });
  }, []);

  const updateLocalUserRecord = (userId, updater) => {
    setUsers((prev) =>
      prev.map((u) =>
        u.id === userId ? (typeof updater === 'function' ? updater(u) : { ...u, ...updater }) : u
      )
    );
  };

  const registerCustomer = async ({ fullName, email, phone, country, password }) => {
    const normalizedEmail = email.trim().toLowerCase();

    try {
      const data = await apiRequest('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ fullName, email: normalizedEmail, phone, country, password }),
      });
      setAuthToken(data.token);
      setApiUser({ ...data.user, orders: [], notifications: data.user.notifications || [] });
      if (data.devVerificationCode) {
        setPendingVerification({ email: normalizedEmail, code: data.devVerificationCode });
      }
      return { ok: true, verificationCode: data.devVerificationCode, user: data.user };
    } catch (err) {
      if (!err.isNetworkError) {
        return { ok: false, error: err.message };
      }
    }

    if (users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      return { ok: false, error: 'An account with this email address already exists.' };
    }

    const code = generateSixDigitCode();
    const newCustomer = {
      id: `cust-${Date.now()}`,
      role: 'customer',
      fullName: fullName.trim(),
      email: normalizedEmail,
      phone: phone.trim(),
      country: country || 'Nigeria',
      passwordHash: password,
      isEmailVerified: false,
      twoFactorEnabled: false,
      createdAt: new Date().toISOString(),
      addresses: [],
      orders: [],
      notifications: [
        {
          id: `notif-${Date.now()}`,
          title: 'Welcome to ORYVANTA!',
          message: 'Please verify your email address to unlock full checkout and order tracking.',
          time: 'Just now',
          read: false,
          type: 'security',
        },
      ],
    };

    setUsers((prev) => [...prev, newCustomer]);
    setCurrentUserId(newCustomer.id);
    localStorage.setItem(STORAGE_SESSION_KEY, newCustomer.id);
    setPendingVerification({ email: normalizedEmail, code });
    return { ok: true, verificationCode: code, user: newCustomer };
  };

  const loginCustomer = async ({ email, password }) => {
    const normalizedEmail = email.trim().toLowerCase();

    try {
      const data = await apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: normalizedEmail, password }),
      });
      setAuthToken(data.token);
      setApiUser({ ...data.user, orders: [], notifications: data.user.notifications || [] });
      return { ok: true, user: data.user };
    } catch (err) {
      if (!err.isNetworkError) {
        return { ok: false, error: err.message };
      }
    }

    const match = users.find((u) => u.email.toLowerCase() === normalizedEmail);
    if (!match || match.passwordHash !== password) {
      return { ok: false, error: 'Invalid email address or password.' };
    }

    setCurrentUserId(match.id);
    localStorage.setItem(STORAGE_SESSION_KEY, match.id);
    return { ok: true, user: match };
  };

  const logout = () => {
    setAuthToken(null);
    setApiUser(null);
    setCurrentUserId(null);
    localStorage.removeItem(STORAGE_SESSION_KEY);
  };

  const resendVerificationCode = async (email) => {
    const normalizedEmail = email.toLowerCase();
    try {
      const data = await apiRequest('/auth/resend-verification', {
        method: 'POST',
        body: JSON.stringify({ email: normalizedEmail }),
      });
      if (data.devVerificationCode) {
        setPendingVerification({ email: normalizedEmail, code: data.devVerificationCode });
        return data.devVerificationCode;
      }
    } catch {
      // Fallback below if server offline
    }

    const code = generateSixDigitCode();
    setPendingVerification({ email: normalizedEmail, code });
    return code;
  };

  const verifyEmailCode = async (email, codeInput) => {
    const normalizedEmail = email.trim().toLowerCase();
    try {
      const data = await apiRequest('/auth/verify-email', {
        method: 'POST',
        body: JSON.stringify({ email: normalizedEmail, code: codeInput.trim() }),
      });
      if (data?.user) {
        setApiUser((prev) => ({ ...(prev || {}), ...data.user }));
      }
      setPendingVerification(null);
      return { ok: true };
    } catch (err) {
      if (!err.isNetworkError) {
        return { ok: false, error: err.message };
      }
    }

    if (!pendingVerification || pendingVerification.email !== normalizedEmail) {
      return { ok: false, error: 'No active verification code found. Please request a new code.' };
    }
    if (pendingVerification.code !== codeInput.trim()) {
      return { ok: false, error: 'Incorrect verification code. Please check and try again.' };
    }

    const target = users.find((u) => u.email.toLowerCase() === normalizedEmail);
    if (target) {
      updateLocalUserRecord(target.id, { isEmailVerified: true });
    }
    setPendingVerification(null);
    return { ok: true };
  };

  const requestPasswordReset = async (email) => {
    const normalizedEmail = email.trim().toLowerCase();
    try {
      const data = await apiRequest('/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email: normalizedEmail }),
      });
      setPendingReset({ email: normalizedEmail, token: data.devResetToken });
      return { ok: true, resetToken: data.devResetToken };
    } catch (err) {
      if (!err.isNetworkError) {
        return { ok: false, error: err.message };
      }
    }

    const target = users.find((u) => u.email.toLowerCase() === normalizedEmail);
    if (!target) {
      return { ok: false, error: 'No customer account was found with that email address.' };
    }
    const token = `ORY-${generateSixDigitCode()}`;
    setPendingReset({ email: normalizedEmail, token });
    return { ok: true, resetToken: token };
  };

  const resetPassword = async ({ email, token, newPassword }) => {
    const normalizedEmail = email.trim().toLowerCase();
    try {
      await apiRequest('/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ email: normalizedEmail, token: token.trim(), newPassword }),
      });
      setPendingReset(null);
      return { ok: true };
    } catch (err) {
      if (!err.isNetworkError) {
        return { ok: false, error: err.message };
      }
    }

    if (
      !pendingReset ||
      pendingReset.email !== normalizedEmail ||
      pendingReset.token !== token.trim()
    ) {
      return { ok: false, error: 'Invalid or expired password reset token.' };
    }

    const target = users.find((u) => u.email.toLowerCase() === normalizedEmail);
    if (!target) {
      return { ok: false, error: 'Account not found.' };
    }

    updateLocalUserRecord(target.id, { passwordHash: newPassword });
    setPendingReset(null);
    return { ok: true };
  };

  const updateProfile = async (updates) => {
    if (!user) return;
    if (apiUser && getAuthToken()) {
      try {
        const data = await apiRequest('/auth/profile', {
          method: 'PATCH',
          body: JSON.stringify(updates),
        });
        setApiUser((prev) => ({ ...(prev || {}), ...data.user }));
        return;
      } catch {
        // Fallback below if offline
      }
    }
    updateLocalUserRecord(user.id, updates);
  };

  const changePassword = async (currentPassword, newPassword) => {
    if (!user) return { ok: false, error: 'You must be signed in.' };
    if (apiUser && getAuthToken()) {
      try {
        await apiRequest('/auth/change-password', {
          method: 'PATCH',
          body: JSON.stringify({ currentPassword, newPassword }),
        });
        return { ok: true };
      } catch (err) {
        if (!err.isNetworkError) return { ok: false, error: err.message };
      }
    }

    if (user.passwordHash !== currentPassword) {
      return { ok: false, error: 'Current password is incorrect.' };
    }
    updateLocalUserRecord(user.id, { passwordHash: newPassword });
    return { ok: true };
  };

  const addAddress = async (addressData) => {
    if (!user) return;
    if (apiUser && getAuthToken()) {
      try {
        const data = await apiRequest('/auth/addresses', {
          method: 'POST',
          body: JSON.stringify(addressData),
        });
        setApiUser((prev) => ({ ...(prev || {}), ...data.user }));
        return;
      } catch {
        // Fallback if offline
      }
    }

    const newAddr = {
      ...addressData,
      id: `addr-${Date.now()}`,
      isDefault: user.addresses.length === 0 ? true : Boolean(addressData.isDefault),
    };
    updateLocalUserRecord(user.id, (prev) => {
      const base = newAddr.isDefault
        ? prev.addresses.map((a) => ({ ...a, isDefault: false }))
        : prev.addresses;
      return { ...prev, addresses: [newAddr, ...base] };
    });
  };

  const setDefaultAddress = async (addressId) => {
    if (!user) return;
    if (apiUser && getAuthToken()) {
      try {
        const data = await apiRequest(`/auth/addresses/${addressId}/default`, {
          method: 'PATCH',
        });
        setApiUser((prev) => ({ ...(prev || {}), ...data.user }));
        return;
      } catch {
        // Fallback if offline
      }
    }

    updateLocalUserRecord(user.id, (prev) => ({
      ...prev,
      addresses: prev.addresses.map((a) => ({
        ...a,
        isDefault: (a._id || a.id) === addressId,
      })),
    }));
  };

  const deleteAddress = async (addressId) => {
    if (!user) return;
    if (apiUser && getAuthToken()) {
      try {
        const data = await apiRequest(`/auth/addresses/${addressId}`, {
          method: 'DELETE',
        });
        setApiUser((prev) => ({ ...(prev || {}), ...data.user }));
        return;
      } catch {
        // Fallback if offline
      }
    }

    updateLocalUserRecord(user.id, (prev) => {
      const remaining = prev.addresses.filter((a) => (a._id || a.id) !== addressId);
      if (remaining.length > 0 && !remaining.some((a) => a.isDefault)) {
        remaining[0] = { ...remaining[0], isDefault: true };
      }
      return { ...prev, addresses: remaining };
    });
  };

  const markNotificationRead = (notifId) => {
    if (!user) return;
    if (apiUser) {
      setApiUser((prev) => ({
        ...prev,
        notifications: (prev.notifications || []).map((n) =>
          (n._id || n.id) === notifId ? { ...n, read: true } : n
        ),
      }));
      return;
    }
    updateLocalUserRecord(user.id, (prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === notifId ? { ...n, read: true } : n)),
    }));
  };

  const markAllNotificationsRead = () => {
    if (!user) return;
    if (apiUser) {
      setApiUser((prev) => ({
        ...prev,
        notifications: (prev.notifications || []).map((n) => ({ ...n, read: true })),
      }));
      return;
    }
    updateLocalUserRecord(user.id, (prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  };

  const placeCustomerOrder = (order) => {
    if (!user) return;
    const notif = {
      id: `notif-${Date.now()}`,
      title: `Order ${order.id} Confirmed`,
      message: `Your order with ${order.sellerCount} seller(s) has been placed via ${order.paymentMethod}.`,
      time: 'Just now',
      read: false,
      type: 'order',
    };

    if (apiUser) {
      setApiUser((prev) => ({
        ...prev,
        orders: [order, ...(prev.orders || [])],
        notifications: [notif, ...(prev.notifications || [])],
      }));
      return;
    }

    updateLocalUserRecord(user.id, (prev) => ({
      ...prev,
      orders: [order, ...prev.orders],
      notifications: [notif, ...prev.notifications],
    }));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        isBackendSession: Boolean(apiUser),
        pendingVerification,
        pendingReset,
        registerCustomer,
        loginCustomer,
        logout,
        resendVerificationCode,
        verifyEmailCode,
        requestPasswordReset,
        resetPassword,
        updateProfile,
        changePassword,
        addAddress,
        setDefaultAddress,
        deleteAddress,
        markNotificationRead,
        markAllNotificationsRead,
        placeCustomerOrder,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}
