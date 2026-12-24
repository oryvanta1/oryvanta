import { useCatalog } from '../../context/CatalogContext';
import React, { useState } from 'react';
import { Link, NavLink, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  BadgeCheck,
  Bell,
  Check,
  CheckCircle2,
  Heart,
  LogOut,
  MapPin,
  Package,
  Plus,
  Shield,
  Trash2,
  User,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {} from '../../data/mockMarketplaceData';
import { SUPPORTED_REGIONS, formatPrice } from '../../utils/currency';
import ProductCard from '../../components/common/ProductCard';

const NAV_ITEMS = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'orders', label: 'Order History', icon: Package },
  { id: 'addresses', label: 'Delivery Addresses', icon: MapPin },
  { id: 'wishlist', label: 'Saved Wishlist', icon: Heart },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'security', label: 'Security Settings', icon: Shield },
];

export default function AccountDashboardPage({
  region,
  wishlistIds,
  onToggleWishlist,
  onAddToCart,
}) {
  const { section = 'profile' } = useParams();
  const navigate = useNavigate();
  const {
    user,
    logout,
    resendVerificationCode,
    updateProfile,
    changePassword,
    beginAuthenticatorSetup,
    confirmAuthenticatorSetup,
    disableAuthenticator,
    deleteAccount,
    addAddress,
    setDefaultAddress,
    deleteAddress,
    markNotificationRead,
    markAllNotificationsRead,
  } = useAuth();

  // Profile form state
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [country, setCountry] = useState(user?.country || 'Nigeria');
  const [profileSaved, setProfileSaved] = useState(false);
  const [profileError, setProfileError] = useState('');

  // Address form state
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [addrLabel, setAddrLabel] = useState('');
  const [addrRecipient, setAddrRecipient] = useState(user?.fullName || '');
  const [addrPhone, setAddrPhone] = useState(user?.phone || '');
  const [addrStreet, setAddrStreet] = useState('');
  const [addrCity, setAddrCity] = useState('');
  const [addrState, setAddrState] = useState('');
  const [addrCountry, setAddrCountry] = useState('Nigeria');
  const [addrPostal, setAddrPostal] = useState('');
  const [addrDefault, setAddrDefault] = useState(true);

  // Security password change state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [securityMessage, setSecurityMessage] = useState(null);
  const [authenticatorSetup, setAuthenticatorSetup] = useState(null);
  const [authenticatorCode, setAuthenticatorCode] = useState('');
  const [authenticatorBusy, setAuthenticatorBusy] = useState(false);
  const [recoveryCodes, setRecoveryCodes] = useState([]);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [deleteConfirmation, setDeleteConfirmation] = useState('');
  const [deleteError, setDeleteError] = useState('');
  const [deleting, setDeleting] = useState(false);

  const handleDeleteAccount = async (event) => {
    event.preventDefault();
    setDeleting(true);
    setDeleteError('');
    const result = await deleteAccount(deletePassword, deleteConfirmation);
    setDeleting(false);
    if (!result.ok) { setDeleteError(result.error); return; }
    navigate('/account/register', { replace: true, state: { accountDeleted: true } });
  };

  if (!user) return null;

  const unreadCount = user.notifications.filter((n) => !n.read).length;
  const { products: ALL_PRODUCTS } = useCatalog();
  const wishlistProducts = ALL_PRODUCTS.filter((p) => wishlistIds.includes(p.id));

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setProfileError('');
    const result = await updateProfile({ fullName: fullName.trim(), phone: phone.trim(), country });
    if (!result.ok) {
      setProfileError(result.error);
      return;
    }
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 2000);
  };

  const handleBeginAuthenticator = async () => {
    setAuthenticatorBusy(true);
    setSecurityMessage(null);
    const result = await beginAuthenticatorSetup();
    setAuthenticatorBusy(false);
    if (!result.ok) setSecurityMessage({ type: 'error', text: result.error });
    else setAuthenticatorSetup(result);
  };

  const handleConfirmAuthenticator = async (event) => {
    event.preventDefault();
    setAuthenticatorBusy(true);
    setSecurityMessage(null);
    const result = await confirmAuthenticatorSetup(authenticatorCode);
    setAuthenticatorBusy(false);
    if (!result.ok) setSecurityMessage({ type: 'error', text: result.error });
    else {
      setAuthenticatorSetup(null);
      setAuthenticatorCode('');
      setRecoveryCodes(result.recoveryCodes || []);
      setSecurityMessage({ type: 'success', text: 'Authenticator two-factor authentication is enabled.' });
    }
  };

  const handleDisableAuthenticator = async (event) => {
    event.preventDefault();
    setAuthenticatorBusy(true);
    setSecurityMessage(null);
    const result = await disableAuthenticator(authenticatorCode);
    setAuthenticatorBusy(false);
    if (!result.ok) setSecurityMessage({ type: 'error', text: result.error });
    else {
      setAuthenticatorCode('');
      setSecurityMessage({ type: 'success', text: 'Authenticator two-factor authentication is disabled.' });
    }
  };

  const handleAddAddress = (e) => {
    e.preventDefault();
    addAddress({
      label: addrLabel.trim() || 'Home',
      recipientName: addrRecipient.trim(),
      phone: addrPhone.trim(),
      street: addrStreet.trim(),
      city: addrCity.trim(),
      state: addrState.trim(),
      country: addrCountry,
      postalCode: addrPostal.trim(),
      isDefault: addrDefault,
    });
    setAddrLabel('');
    setAddrStreet('');
    setAddrCity('');
    setAddrState('');
    setAddrPostal('');
    setShowAddressForm(false);
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setSecurityMessage(null);
    if (newPassword.length < 8) {
      setSecurityMessage({ type: 'error', text: 'New password must be at least 8 characters.' });
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setSecurityMessage({ type: 'error', text: 'New passwords do not match.' });
      return;
    }
    const res = await changePassword(currentPassword, newPassword);
    if (!res.ok) {
      setSecurityMessage({ type: 'error', text: res.error });
      return;
    }
    setCurrentPassword('');
    setNewPassword('');
    setConfirmNewPassword('');
    setSecurityMessage({ type: 'success', text: 'Password updated successfully.' });
  };

  const handleVerifyNow = () => {
    resendVerificationCode(user.email);
    navigate('/account/verify-email');
  };

  const handleSignOut = () => {
    logout();
    navigate('/', { replace: true });
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Unverified Email Notice */}
      {!user.isEmailVerified && (
        <div className="mb-6 flex flex-col items-start justify-between gap-4 rounded-2xl border border-amber-200 bg-amber-50 p-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
            <div className="text-xs text-amber-900">
              <p className="font-bold">Verify your email address ({user.email})</p>
              <p className="mt-0.5 text-amber-800">
                Complete email verification to secure password recovery and order alerts.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleVerifyNow}
            className="shrink-0 rounded-xl bg-amber-600 px-4 py-2 text-xs font-bold text-white hover:bg-amber-700"
          >
            Verify Email Now
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-7 lg:grid-cols-12">
        {/* Sidebar */}
        <aside className="lg:col-span-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#0B1A33] font-display text-base font-extrabold text-white">
                {user.fullName
                  .split(' ')
                  .map((n) => n[0])
                  .join('')
                  .slice(0, 2)
                  .toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="truncate font-display text-sm font-bold text-[#0B1A33]">
                  {user.fullName}
                </p>
                <p className="truncate text-xs text-slate-500">{user.email}</p>
              </div>
            </div>

            <nav className="mt-4 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const target = item.id === 'profile' ? '/account' : `/account/${item.id}`;
                const isActive = section === item.id;
                return (
                  <NavLink
                    key={item.id}
                    to={target}
                    end={item.id === 'profile'}
                    className={`flex items-center justify-between rounded-xl px-3 py-2.5 text-xs font-semibold transition-colors ${
                      isActive
                        ? 'bg-[#0B1A33] text-white'
                        : 'text-slate-700 hover:bg-slate-50 hover:text-blue-700'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </span>
                    {item.id === 'notifications' && unreadCount > 0 && (
                      <span className="rounded-full bg-blue-600 px-2 py-0.5 text-[10px] font-bold text-white">
                        {unreadCount}
                      </span>
                    )}
                  </NavLink>
                );
              })}
            </nav>

            <button
              type="button"
              onClick={handleSignOut}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 py-2.5 text-xs font-semibold text-rose-600 transition-colors hover:bg-rose-50"
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </button>
          </div>
        </aside>

        {/* Active Panel Content */}
        <section className="lg:col-span-9">
          {section === 'profile' && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <h1 className="font-display text-xl font-extrabold text-[#0B1A33]">
                    Profile Management
                  </h1>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Manage your personal details and default shopping region.
                  </p>
                </div>
                {user.isEmailVerified ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                    <BadgeCheck className="h-4 w-4" />
                    Email Verified
                  </span>
                ) : (
                  <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
                    Email Unverified
                  </span>
                )}
              </div>

              <form onSubmit={handleSaveProfile} className="mt-6 space-y-4 max-w-xl">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Email Address
                  </label>
                  <input
                    type="email"
                    disabled
                    value={user.email}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-500"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      Primary Country
                    </label>
                    <select
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-blue-600 focus:outline-none"
                    >
                      {SUPPORTED_REGIONS.map((item) => (
                        <option key={item.code} value={item.country}>
                          {item.flag} {item.country}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex items-center gap-3 pt-2">
                  <button
                    type="submit"
                    className="rounded-xl bg-[#0B1A33] px-6 py-2.5 text-xs font-bold text-white hover:bg-[#1D4ED8]"
                  >
                    Save Changes
                  </button>
                  {profileSaved && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                      <Check className="h-4 w-4" /> Saved
                    </span>
                  )}
                </div>
                {profileError && <p role="alert" className="text-xs font-semibold text-rose-700">{profileError}</p>}
              </form>
            </div>
          )}

          {section === 'addresses' && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <h1 className="font-display text-xl font-extrabold text-[#0B1A33]">
                    Delivery Addresses
                  </h1>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Manage Nigerian and international shipping destinations.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddressForm((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#1D4ED8] px-4 py-2 text-xs font-bold text-white hover:bg-[#0B1A33]"
                >
                  <Plus className="h-4 w-4" />
                  {showAddressForm ? 'Cancel' : 'Add New Address'}
                </button>
              </div>

              {showAddressForm && (
                <form
                  onSubmit={handleAddAddress}
                  className="mt-5 space-y-3 rounded-2xl border border-blue-200 bg-blue-50/40 p-5"
                >
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <input
                      type="text"
                      placeholder="Label (e.g. Home, Office)"
                      value={addrLabel}
                      onChange={(e) => setAddrLabel(e.target.value)}
                      className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs focus:border-blue-600 focus:outline-none"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Recipient Full Name"
                      value={addrRecipient}
                      onChange={(e) => setAddrRecipient(e.target.value)}
                      className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs focus:border-blue-600 focus:outline-none"
                    />
                    <input
                      type="tel"
                      required
                      placeholder="Phone Number"
                      value={addrPhone}
                      onChange={(e) => setAddrPhone(e.target.value)}
                      className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs focus:border-blue-600 focus:outline-none"
                    />
                  </div>
                  <input
                    type="text"
                    required
                    placeholder="Street Address & Landmark"
                    value={addrStreet}
                    onChange={(e) => setAddrStreet(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs focus:border-blue-600 focus:outline-none"
                  />
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <input
                      type="text"
                      required
                      placeholder="City"
                      value={addrCity}
                      onChange={(e) => setAddrCity(e.target.value)}
                      className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs focus:border-blue-600 focus:outline-none"
                    />
                    <input
                      type="text"
                      required
                      placeholder="State / Region"
                      value={addrState}
                      onChange={(e) => setAddrState(e.target.value)}
                      className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs focus:border-blue-600 focus:outline-none"
                    />
                    <select
                      value={addrCountry}
                      onChange={(e) => setAddrCountry(e.target.value)}
                      className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs focus:border-blue-600 focus:outline-none"
                    >
                      {SUPPORTED_REGIONS.map((r) => (
                        <option key={r.code} value={r.country}>
                          {r.country}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      placeholder="Postal Code"
                      value={addrPostal}
                      onChange={(e) => setAddrPostal(e.target.value)}
                      className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs focus:border-blue-600 focus:outline-none"
                    />
                  </div>
                  <label className="flex items-center gap-2 text-xs text-slate-700">
                    <input
                      type="checkbox"
                      checked={addrDefault}
                      onChange={(e) => setAddrDefault(e.target.checked)}
                      className="h-4 w-4 rounded accent-blue-600"
                    />
                    Set as default delivery address
                  </label>
                  <button
                    type="submit"
                    className="rounded-xl bg-[#0B1A33] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#1D4ED8]"
                  >
                    Save Delivery Address
                  </button>
                </form>
              )}

              <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
                {user.addresses.length > 0 ? (
                  user.addresses.map((addr) => {
                    const addrId = addr._id || addr.id;
                    return (
                    <div
                      key={addrId}
                      className={`flex flex-col justify-between rounded-2xl border p-4 ${
                        addr.isDefault ? 'border-blue-300 bg-blue-50/30' : 'border-slate-200'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-display text-sm font-bold text-[#0B1A33]">
                            {addr.label}
                          </span>
                          {addr.isDefault && (
                            <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-[10px] font-bold text-blue-700">
                              Default
                            </span>
                          )}
                        </div>
                        <p className="mt-2 text-xs font-semibold text-slate-800">
                          {addr.recipientName}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-600">{addr.street}</p>
                        <p className="text-xs text-slate-600">
                          {addr.city}, {addr.state}, {addr.country}{' '}
                          {addr.postalCode ? `(${addr.postalCode})` : ''}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">{addr.phone}</p>
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                        {!addr.isDefault ? (
                          <button
                            type="button"
                            onClick={() => setDefaultAddress(addrId)}
                            className="font-semibold text-blue-700 hover:underline"
                          >
                            Set as default
                          </button>
                        ) : (
                          <span className="text-slate-400">Primary checkout address</span>
                        )}
                        <button
                          type="button"
                          onClick={() => deleteAddress(addrId)}
                          className="inline-flex items-center gap-1 text-rose-600 hover:underline"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Remove
                        </button>
                      </div>
                    </div>
                  );})
                ) : (
                  <p className="text-sm text-slate-500">No delivery addresses saved yet.</p>
                )}
              </div>
            </div>
          )}

          {section === 'orders' && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
              <h1 className="border-b border-slate-100 pb-4 font-display text-xl font-extrabold text-[#0B1A33]">
                Order History
              </h1>
              <div className="mt-5 space-y-4">
                {user.orders.length > 0 ? (
                  user.orders.map((order) => (
                    <div
                      key={order.id}
                      className="rounded-2xl border border-slate-200 p-5 transition-colors hover:border-blue-200"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3 text-xs">
                        <div className="flex flex-wrap items-center gap-3">
                          <span className="font-mono font-bold text-[#0B1A33]">{order.id}</span>
                          <span className="text-slate-500">Placed {order.date}</span>
                          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-slate-600">
                            {order.paymentMethod}
                          </span>
                        </div>
                        <span
                          className={`rounded-full px-3 py-1 font-bold ${
                            order.status === 'Delivered'
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-blue-50 text-blue-700'
                          }`}
                        >
                          {order.status}
                        </span>
                      </div>

                      <div className="mt-3 space-y-2">
                        {order.items.map((item) => (
                          <div
                            key={item.id}
                            className="flex items-center justify-between gap-4 text-xs"
                          >
                            <div>
                              <Link
                                to={`/product/${item.id}`}
                                className="font-semibold text-slate-900 hover:text-blue-700"
                              >
                                {item.name}
                              </Link>
                              <p className="text-slate-500">
                                Seller: {item.seller} • Qty: {item.quantity}
                              </p>
                            </div>
                            <span className="font-semibold text-[#0B1A33]">
                              {formatPrice(item.priceNGN * item.quantity, region)}
                            </span>
                          </div>
                        ))}
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                        <span className="font-bold text-[#0B1A33]">
                          Total: {formatPrice(order.totalNGN, region)}
                        </span>
                        <Link
                          to="/orders/track"
                          className="font-semibold text-blue-700 hover:underline"
                        >
                          Track Shipment &rarr;
                        </Link>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="py-8 text-center">
                    <p className="text-sm text-slate-600">You haven&apos;t placed any orders yet.</p>
                    <Link
                      to="/categories"
                      className="mt-3 inline-block rounded-xl bg-[#0B1A33] px-5 py-2.5 text-xs font-semibold text-white"
                    >
                      Start Shopping
                    </Link>
                  </div>
                )}
              </div>
            </div>
          )}

          {section === 'wishlist' && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
              <div className="border-b border-slate-100 pb-4">
                <h1 className="font-display text-xl font-extrabold text-[#0B1A33]">
                  Saved Wishlist ({wishlistProducts.length})
                </h1>
              </div>
              {wishlistProducts.length > 0 ? (
                <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {wishlistProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      region={region}
                      isWishlisted
                      onToggleWishlist={onToggleWishlist}
                      onAddToCart={onAddToCart}
                    />
                  ))}
                </div>
              ) : (
                <p className="mt-6 text-sm text-slate-500">
                  Your wishlist is empty. Tap the heart icon on any product to save it here.
                </p>
              )}
            </div>
          )}

          {section === 'notifications' && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <h1 className="font-display text-xl font-extrabold text-[#0B1A33]">
                  Notifications
                </h1>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={markAllNotificationsRead}
                    className="text-xs font-semibold text-blue-700 hover:underline"
                  >
                    Mark all as read
                  </button>
                )}
              </div>
              <div className="mt-5 space-y-3">
                {user.notifications.map((notif) => (
                  <div
                    key={notif.id}
                    className={`flex items-start justify-between gap-4 rounded-2xl border p-4 ${
                      notif.read ? 'border-slate-200 bg-white' : 'border-blue-200 bg-blue-50/40'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        {!notif.read && <span className="h-2 w-2 rounded-full bg-blue-600" />}
                        <h3 className="text-sm font-bold text-[#0B1A33]">{notif.title}</h3>
                      </div>
                      <p className="mt-1 text-xs text-slate-600">{notif.message}</p>
                      <span className="mt-1.5 block text-[11px] text-slate-400">{notif.time}</span>
                    </div>
                    {!notif.read && (
                      <button
                        type="button"
                        onClick={() => markNotificationRead(notif.id)}
                        className="shrink-0 text-xs font-semibold text-blue-700 hover:underline"
                      >
                        Mark read
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {section === 'security' && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
                <h1 className="border-b border-slate-100 pb-4 font-display text-xl font-extrabold text-[#0B1A33]">
                  Account Security Settings
                </h1>

                <form onSubmit={handlePasswordChange} className="mt-6 max-w-md space-y-4">
                  <h2 className="text-sm font-bold text-[#0B1A33]">Change Password</h2>
                  {securityMessage && (
                    <div
                      className={`flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-medium ${
                        securityMessage.type === 'success'
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                          : 'border-rose-200 bg-rose-50 text-rose-700'
                      }`}
                    >
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                      <span>{securityMessage.text}</span>
                    </div>
                  )}
                  <input
                    type="password"
                    required
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Current password"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-600 focus:outline-none"
                  />
                  <input
                    type="password"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="New password (min 8 characters)"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-600 focus:outline-none"
                  />
                  <input
                    type="password"
                    required
                    value={confirmNewPassword}
                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                    placeholder="Confirm new password"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-600 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="rounded-xl bg-[#0B1A33] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#1D4ED8]"
                  >
                    Update Password
                  </button>
                </form>

                  <div className="mt-8 border-t border-rose-100 pt-6">
                    <h3 className="font-bold text-rose-700">Delete account</h3>
                    <p className="mt-1 text-sm text-slate-600">
                      Permanently remove your login and profile. You can register again with this email immediately.
                      Order records may be retained.
                    </p>
                    {!deleteOpen ? (
                      <button type="button" onClick={() => setDeleteOpen(true)}
                        className="mt-4 rounded-xl border border-rose-300 px-4 py-2 text-sm font-bold text-rose-700 hover:bg-rose-50">
                        Delete my account
                      </button>
                    ) : (
                      <form onSubmit={handleDeleteAccount} className="mt-4 max-w-md space-y-3">
                        <input type="password" autoComplete="current-password" required value={deletePassword}
                          onChange={e => setDeletePassword(e.target.value)} placeholder="Confirm your password"
                          className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
                        <input required value={deleteConfirmation} onChange={e => setDeleteConfirmation(e.target.value)}
                          placeholder="Type DELETE" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
                        {deleteError && <p role="alert" className="text-sm text-rose-700">{deleteError}</p>}
                        <div className="flex gap-3">
                          <button disabled={deleting || deleteConfirmation !== 'DELETE'} type="submit"
                            className="rounded-xl bg-rose-700 px-4 py-2 text-sm font-bold text-white disabled:opacity-50">
                            {deleting ? 'Deleting…' : 'Confirm deletion'}
                          </button>
                          <button type="button" onClick={() => {
                            setDeleteOpen(false); setDeletePassword(''); setDeleteConfirmation(''); setDeleteError('');
                          }} className="rounded-xl border border-slate-300 px-4 py-2 text-sm">Cancel</button>
                        </div>
                      </form>
                    )}
                  </div>
                <div className="mt-8 border-t border-slate-100 pt-6">
                  <h2 className="text-sm font-bold text-[#0B1A33]">Two-factor authentication</h2>
                  <p className="mt-1 text-xs leading-5 text-slate-500">Use an authenticator app to require a rotating code whenever your account signs in.</p>
                  <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-5">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h3 className="text-sm font-bold text-[#0B1A33]">Authenticator app</h3>
                        <p className="mt-1 text-xs text-slate-600">{user.twoFactorEnabled ? 'Your account asks for an authenticator code at sign-in.' : 'Add an app such as Google Authenticator, Microsoft Authenticator, or 1Password.'}</p>
                      </div>
                      <span className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold ${user.twoFactorEnabled ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-700'}`}>
                        {user.twoFactorEnabled ? 'ON' : 'OFF'}
                      </span>
                    </div>
                    {securityMessage && (
                      <p role="status" className={`mt-3 text-xs font-semibold ${securityMessage.type === 'success' ? 'text-emerald-700' : 'text-rose-700'}`}>{securityMessage.text}</p>
                    )}
                    {user.twoFactorEnabled ? (
                      <form onSubmit={handleDisableAuthenticator} className="mt-4 flex flex-col gap-2 sm:flex-row">
                        <input type="text" inputMode="text" autoComplete="one-time-code" maxLength={12} required
                          value={authenticatorCode} onChange={event => setAuthenticatorCode(event.target.value.replace(/[^a-f0-9]/gi, '').slice(0, 12).toUpperCase())}
                          placeholder="6-digit app or recovery code" aria-label="Authenticator or recovery code"
                          className="min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm focus:border-blue-600 focus:outline-none" />
                        <button type="submit" disabled={authenticatorBusy || ![6, 12].includes(authenticatorCode.length)}
                          className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-50">
                          {authenticatorBusy ? 'Working…' : 'Turn off'}
                        </button>
                      </form>
                    ) : authenticatorSetup ? (
                      <form onSubmit={handleConfirmAuthenticator} className="mt-4 space-y-3">
                        <ol className="list-decimal space-y-1 pl-5 text-xs leading-5 text-slate-600">
                          <li>In your authenticator app, add a new account using the setup key below.</li>
                          <li>Enter the current 6-digit code to confirm setup.</li>
                        </ol>
                        <div>
                          <label className="mb-1 block text-[11px] font-semibold text-slate-700">Setup key</label>
                          <code className="block break-all rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs tracking-wider text-slate-800">{authenticatorSetup.secret}</code>
                          <p className="mt-1 text-[10px] text-slate-500">Keep this key private. Anyone with it can generate your sign-in codes.</p>
                        </div>
                        <label className="block">
                          <span className="mb-1 block text-[11px] font-semibold text-slate-700">6-digit code</span>
                          <input type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required
                            value={authenticatorCode} onChange={event => setAuthenticatorCode(event.target.value.replace(/\D/g, '').slice(0, 6))}
                            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm tracking-widest focus:border-blue-600 focus:outline-none" />
                        </label>
                        <div className="flex gap-2">
                          <button type="submit" disabled={authenticatorBusy || authenticatorCode.length !== 6} className="rounded-xl bg-[#0B1A33] px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-700 disabled:opacity-50">{authenticatorBusy ? 'Verifying…' : 'Verify and enable'}</button>
                          <button type="button" onClick={() => { setAuthenticatorSetup(null); setAuthenticatorCode(''); }} className="rounded-xl border border-slate-300 px-4 py-2.5 text-xs font-semibold text-slate-700">Cancel</button>
                        </div>
                      </form>
                    ) : (
                      <button type="button" onClick={handleBeginAuthenticator} disabled={authenticatorBusy}
                        className="mt-4 rounded-xl bg-[#0B1A33] px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-700 disabled:opacity-50">
                        {authenticatorBusy ? 'Preparing setup…' : 'Set up authenticator'}
                      </button>
                    )}
                    {recoveryCodes.length > 0 && (
                      <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4">
                        <h4 className="text-xs font-bold text-amber-950">Save your one-time recovery codes</h4>
                        <p className="mt-1 text-[11px] leading-5 text-amber-900">Each code works once if you lose access to your authenticator. They are shown only now. Store them somewhere private.</p>
                        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                          {recoveryCodes.map(code => <code key={code} className="rounded-lg border border-amber-200 bg-white px-2 py-1.5 text-center text-xs font-semibold tracking-wide text-slate-800">{code}</code>)}
                        </div>
                        <button type="button" onClick={() => navigator.clipboard?.writeText(recoveryCodes.join('\n'))}
                          className="mt-3 rounded-lg border border-amber-300 bg-white px-3 py-2 text-[11px] font-bold text-amber-950 hover:bg-amber-100">Copy recovery codes</button>
                      </div>
                    )}
                  </div>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <div className="rounded-2xl border border-slate-200 p-4">
                      <h3 className="text-xs font-bold text-[#0B1A33]">Passkeys</h3>
                      <p className="mt-1 text-xs leading-5 text-slate-500">Passkey sign-in is not available yet. Password sign-in and authenticator verification are active.</p>
                      <span className="mt-3 inline-flex rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-semibold text-slate-500">Coming soon</span>
                    </div>
                    <div className="rounded-2xl border border-slate-200 p-4">
                      <h3 className="text-xs font-bold text-[#0B1A33]">Sign-in alerts</h3>
                      <p className="mt-1 text-xs leading-5 text-slate-500">ORYVANTA sends an email alert after suspicious password attempts and successful sign-ins.</p>
                      <span className="mt-3 inline-flex rounded-full bg-blue-50 px-2.5 py-1 text-[10px] font-semibold text-blue-700">Email alerts</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
