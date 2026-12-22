import React, { createContext, useContext, useEffect, useState } from 'react';
import { apiRequest, getAuthToken, setAuthToken } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [pendingVerification, setPendingVerification] = useState(null);
  const [pendingReset, setPendingReset] = useState(null);

  const refreshOrders = async () => {
    const { orders } = await apiRequest('/orders/my-orders');
    const normalized = orders.map(o => ({
      ...o, id: o.orderNumber, date: o.createdAt?.slice(0, 10),
      items: o.shipments.flatMap(s => s.items.map(i => ({
        ...i, id: i.externalProductId || i.product, priceNGN: i.unitPriceNGN
      })))
    }));
    setUser(prev => prev ? { ...prev, orders: normalized } : prev);
  };

  useEffect(() => {
    if (!getAuthToken()) return;
    apiRequest('/auth/me').then(({ user: account }) => {
      setUser({ ...account, orders: [] });
      refreshOrders().catch(() => {});
    }).catch(err => {
      if (err.status === 401 || err.status === 403) setAuthToken(null);
    });
  }, []);

  const request = async (path, body, method = 'POST') => {
    try {
      const data = await apiRequest(path, { method, ...(body ? { body: JSON.stringify(body) } : {}) });
      return { ok: true, ...data };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  };

  const authenticate = async (path, body) => {
    const result = await request(path, body);
    if (!result.ok) return result;
    setAuthToken(result.token);
    setUser({ ...result.user, orders: [] });
    if (result.emailDelivery || result.devVerificationCode) setPendingVerification({ email: body.email, code: result.devVerificationCode, delivery: result.emailDelivery });
    refreshOrders().catch(() => {});
    return { ...result, verificationCode: result.devVerificationCode };
  };
  const registerCustomer = data => authenticate('/auth/register', data);
  const loginCustomer = data => authenticate('/auth/login', data);
  const registerSeller = data => authenticate('/marketplace/register', data);
  const logout = () => { setAuthToken(null); setUser(null); setPendingVerification(null); setPendingReset(null); };
  const verifyEmailCode = async (email, code) => {
    const result = await request('/auth/verify-email', { email, code });
    if (result.ok) { setUser(prev => prev ? { ...prev, ...result.user } : prev); setPendingVerification(null); }
    return result;
  };
  const resendVerificationCode = async email => {
    const result = await request('/auth/resend-verification', { email });
    if (result.ok && result.devVerificationCode) setPendingVerification({ email, code: result.devVerificationCode });
    return result;
  };
  const requestPasswordReset = async email => {
    const result = await request('/auth/forgot-password', { email });
    if (result.ok) setPendingReset({ email, token: result.devResetToken });
    return { ...result, resetToken: result.devResetToken };
  };
  const resetPassword = async data => {
    const result = await request('/auth/reset-password', data);
    if (result.ok) setPendingReset(null);
    return result;
  };
  const updateUser = async (path, body, method) => {
    const result = await request(path, body, method);
    if (result.ok && result.user) setUser(prev => ({ ...prev, ...result.user }));
    return result;
  };
  const updateProfile = data => updateUser('/auth/profile', data, 'PATCH');
  const changePassword = (currentPassword, newPassword) => request('/auth/change-password', { currentPassword, newPassword }, 'PATCH');
  const deleteAccount = async (password, confirmation) => {
    const result = await request('/auth/account', { password, confirmation }, 'DELETE');
    if (result.ok) logout();
    return result;
  };
  const addAddress = data => updateUser('/auth/addresses', data, 'POST');
  const setDefaultAddress = id => updateUser('/auth/addresses/' + id + '/default', null, 'PATCH');
  const deleteAddress = id => updateUser('/auth/addresses/' + id, null, 'DELETE');
  // Notification read state is local until a notification API is implemented.
  const markNotificationRead = id => setUser(prev => prev ? { ...prev, notifications: prev.notifications.map(n => (n._id || n.id) === id ? { ...n, read: true } : n) } : prev);
  const markAllNotificationsRead = () => setUser(prev => prev ? { ...prev, notifications: prev.notifications.map(n => ({ ...n, read: true })) } : prev);

  return <AuthContext.Provider value={{
    user, isAuthenticated: Boolean(user), isBackendSession: Boolean(user),
    pendingVerification, pendingReset, registerCustomer, loginCustomer, registerSeller, logout,
    resendVerificationCode, verifyEmailCode, requestPasswordReset, resetPassword,
    updateProfile, changePassword, deleteAccount, addAddress, setDefaultAddress, deleteAddress,
    markNotificationRead, markAllNotificationsRead, refreshOrders
  }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
