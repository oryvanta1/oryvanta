import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  CreditCard,
  Globe2,
  Lock,
  MapPin,
  Plus,
  ShieldCheck,
  Store,
  Truck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { SUPPORTED_REGIONS, formatPrice } from '../utils/currency';
import { calculateCartTotals } from '../utils/pricing';

export default function CheckoutPage({
  cartItems,
  region,
  promoCode,
  shippingSpeed,
  onOrderComplete,
}) {
  const { user, isAuthenticated, addAddress, placeCustomerOrder } = useAuth();
  const navigate = useNavigate();

  const savedAddresses = user?.addresses || [];
  const defaultSaved = savedAddresses.find((a) => a.isDefault) || savedAddresses[0] || null;

  const [selectedAddressId, setSelectedAddressId] = useState(defaultSaved?.id || 'new');
  const [useNewAddress, setUseNewAddress] = useState(!defaultSaved);

  const [newAddress, setNewAddress] = useState({
    label: 'Delivery Address',
    recipientName: user?.fullName || '',
    phone: user?.phone || '',
    street: '',
    city: '',
    state: '',
    country: region.country,
    postalCode: '',
  });
  const [saveNewToAccount, setSaveNewToAccount] = useState(true);

  const [paymentMethod, setPaymentMethod] = useState(
    region.code === 'NG' ? 'Paystack' : 'Flutterwave'
  );
  const [error, setError] = useState('');

  const {
    sellerGroups,
    shippingBreakdown,
    subtotalNGN,
    shippingNGN,
    discountNGN,
    totalNGN,
    appliedPromo,
  } = calculateCartTotals({
    cartItems,
    regionCode: region.code,
    promoCode,
    shippingSpeed,
  });

  const paymentOptions = useMemo(() => {
    const options = [
      {
        id: 'Paystack',
        name: 'Paystack',
        subtitle: 'Nigerian Cards (Verve, Mastercard, Visa), Bank Transfer & USSD',
        badge: 'Recommended in Nigeria',
        icon: CreditCard,
      },
      {
        id: 'Flutterwave',
        name: 'Flutterwave',
        subtitle: `International Cards, Apple Pay & Multi-Currency (${region.currency})`,
        badge: 'International',
        icon: Globe2,
      },
    ];

    if (region.code === 'NG' && totalNGN <= 500000) {
      options.push({
        id: 'Pay on Delivery',
        name: 'Pay on Delivery',
        subtitle: 'Pay via POS or cash transfer upon arrival (eligible NG orders)',
        badge: 'Nigeria Only',
        icon: Truck,
      });
    }
    return options;
  }, [region.code, region.currency, totalNGN]);

  if (cartItems.length === 0) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-extrabold text-[#0B1A33]">
          No items ready for checkout
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Add products to your shopping cart before proceeding to checkout.
        </p>
        <Link
          to="/categories"
          className="mt-6 inline-block rounded-xl bg-[#0B1A33] px-6 py-3 text-xs font-bold text-white"
        >
          Browse Marketplace
        </Link>
      </main>
    );
  }

  const resolvedAddress = useNewAddress
    ? newAddress
    : savedAddresses.find((a) => a.id === selectedAddressId) || defaultSaved;

  const handleConfirmOrder = (e) => {
    e.preventDefault();
    setError('');

    if (
      !resolvedAddress ||
      !resolvedAddress.recipientName?.trim() ||
      !resolvedAddress.phone?.trim() ||
      !resolvedAddress.street?.trim() ||
      !resolvedAddress.city?.trim()
    ) {
      setError('Please select or complete a valid delivery address.');
      return;
    }

    if (useNewAddress && isAuthenticated && saveNewToAccount) {
      addAddress({ ...newAddress, isDefault: savedAddresses.length === 0 });
    }

    const orderId = `ORY-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const shipments = sellerGroups.map((group, idx) => {
      const shipFee =
        shippingBreakdown.find((s) => s.sellerId === group.sellerId)?.feeNGN || 0;
      return {
        shipmentId: `${orderId}-S${idx + 1}`,
        sellerId: group.sellerId,
        sellerName: group.sellerName,
        shipsFrom: group.shipsFrom,
        shippingFeeNGN: shipFee,
        status: 'Confirmed — Preparing Dispatch',
        estimatedArrival:
          shippingSpeed === 'express'
            ? region.code === 'NG'
              ? '24–48 hours'
              : '2–4 business days'
            : region.code === 'NG'
              ? '2–3 business days'
              : '5–8 business days',
        items: group.items,
      };
    });

    const newOrder = {
      id: orderId,
      date: new Date().toISOString().slice(0, 10),
      createdAt: new Date().toISOString(),
      status: paymentMethod === 'Pay on Delivery' ? 'Confirmed (POD)' : 'Confirmed (Dev Preview)',
      currency: region.currency,
      regionCode: region.code,
      paymentMethod,
      paymentVerifiedNote:
        'Development order preview recorded. Live Paystack/Flutterwave backend verification connects in Phase 6 & 10.',
      deliveryAddress: resolvedAddress,
      promoCode: appliedPromo?.code || null,
      subtotalNGN,
      shippingNGN,
      discountNGN,
      totalNGN,
      sellerCount: sellerGroups.length,
      shipments,
      items: cartItems.map((i) => ({
        id: i.id,
        name: i.name,
        quantity: i.quantity,
        priceNGN: i.priceNGN,
        seller: i.seller,
        selectedVariations: i.selectedVariations || {},
      })),
    };

    if (isAuthenticated) {
      placeCustomerOrder(newOrder);
    }

    onOrderComplete(newOrder);
    navigate('/order-confirmation', { state: { order: newOrder }, replace: true });
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-blue-700">
            Secure Multi-Vendor Checkout
          </span>
          <h1 className="mt-1 font-display text-2xl font-extrabold text-[#0B1A33] sm:text-3xl">
            Checkout
          </h1>
        </div>
        {!isAuthenticated && (
          <Link
            to="/account/login"
            state={{ from: '/checkout' }}
            className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100"
          >
            Sign in to use saved addresses &amp; track in Order History &rarr;
          </Link>
        )}
      </div>

      {error && (
        <div className="mb-6 flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleConfirmOrder} className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left Steps */}
        <div className="space-y-6 lg:col-span-8">
          {/* 1. Delivery Address */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#0B1A33] text-xs font-bold text-white">
                  1
                </span>
                <h2 className="font-display text-base font-bold text-[#0B1A33]">
                  Delivery Address
                </h2>
              </div>
              {savedAddresses.length > 0 && (
                <button
                  type="button"
                  onClick={() => setUseNewAddress((prev) => !prev)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline"
                >
                  <Plus className="h-3.5 w-3.5" />
                  {useNewAddress ? 'Use saved address' : 'Deliver to a different address'}
                </button>
              )}
            </div>

            {!useNewAddress && savedAddresses.length > 0 ? (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {savedAddresses.map((addr) => {
                  const selected = selectedAddressId === addr.id;
                  return (
                    <button
                      key={addr.id}
                      type="button"
                      onClick={() => setSelectedAddressId(addr.id)}
                      className={`rounded-2xl border p-4 text-left transition-all ${
                        selected
                          ? 'border-blue-600 bg-blue-50/40 ring-2 ring-blue-600/15'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1.5 text-xs font-bold text-[#0B1A33]">
                          <MapPin className="h-3.5 w-3.5 text-blue-600" />
                          {addr.label}
                        </span>
                        {selected && <CheckCircle2 className="h-4 w-4 text-blue-600" />}
                      </div>
                      <p className="mt-2 text-xs font-semibold text-slate-800">
                        {addr.recipientName}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-600">{addr.street}</p>
                      <p className="text-xs text-slate-600">
                        {addr.city}, {addr.state}, {addr.country}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">{addr.phone}</p>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="space-y-3">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    required
                    value={newAddress.recipientName}
                    onChange={(e) =>
                      setNewAddress((prev) => ({ ...prev, recipientName: e.target.value }))
                    }
                    placeholder="Recipient Full Name"
                    className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs focus:border-blue-600 focus:outline-none"
                  />
                  <input
                    type="tel"
                    required
                    value={newAddress.phone}
                    onChange={(e) =>
                      setNewAddress((prev) => ({ ...prev, phone: e.target.value }))
                    }
                    placeholder="Phone Number (e.g. +234 803...)"
                    className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs focus:border-blue-600 focus:outline-none"
                  />
                </div>
                <input
                  type="text"
                  required
                  value={newAddress.street}
                  onChange={(e) => setNewAddress((prev) => ({ ...prev, street: e.target.value }))}
                  placeholder="Street Address, Apartment & Nearest Landmark"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs focus:border-blue-600 focus:outline-none"
                />
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <input
                    type="text"
                    required
                    value={newAddress.city}
                    onChange={(e) => setNewAddress((prev) => ({ ...prev, city: e.target.value }))}
                    placeholder="City"
                    className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs focus:border-blue-600 focus:outline-none"
                  />
                  <input
                    type="text"
                    required
                    value={newAddress.state}
                    onChange={(e) => setNewAddress((prev) => ({ ...prev, state: e.target.value }))}
                    placeholder="State / Province"
                    className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs focus:border-blue-600 focus:outline-none"
                  />
                  <select
                    value={newAddress.country}
                    onChange={(e) =>
                      setNewAddress((prev) => ({ ...prev, country: e.target.value }))
                    }
                    className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-xs focus:border-blue-600 focus:outline-none"
                  >
                    {SUPPORTED_REGIONS.map((r) => (
                      <option key={r.code} value={r.country}>
                        {r.country}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={newAddress.postalCode}
                    onChange={(e) =>
                      setNewAddress((prev) => ({ ...prev, postalCode: e.target.value }))
                    }
                    placeholder="Postal Code"
                    className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs focus:border-blue-600 focus:outline-none"
                  />
                </div>
                {isAuthenticated && (
                  <label className="flex items-center gap-2 pt-1 text-xs text-slate-600">
                    <input
                      type="checkbox"
                      checked={saveNewToAccount}
                      onChange={(e) => setSaveNewToAccount(e.target.checked)}
                      className="h-4 w-4 rounded accent-blue-600"
                    />
                    Save this address to my account
                  </label>
                )}
              </div>
            )}
          </section>

          {/* 2. Multi-Vendor Shipment Split */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#0B1A33] text-xs font-bold text-white">
                2
              </span>
              <h2 className="font-display text-base font-bold text-[#0B1A33]">
                Seller Shipments ({sellerGroups.length})
              </h2>
            </div>
            <div className="space-y-3">
              {sellerGroups.map((group, idx) => {
                const ship = shippingBreakdown.find((s) => s.sellerId === group.sellerId);
                return (
                  <div
                    key={group.sellerId || group.sellerName}
                    className="flex flex-col justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:flex-row sm:items-center"
                  >
                    <div>
                      <div className="flex items-center gap-2 text-xs font-bold text-[#0B1A33]">
                        <Store className="h-3.5 w-3.5 text-blue-600" />
                        <span>
                          Shipment {idx + 1} of {sellerGroups.length}: {group.sellerName}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-600">
                        {group.items.map((i) => `${i.quantity}x ${i.name}`).join(', ')}
                      </p>
                    </div>
                    <div className="shrink-0 text-left sm:text-right">
                      <span className="block text-xs font-bold text-[#0B1A33]">
                        {ship?.feeNGN === 0
                          ? 'FREE Delivery'
                          : formatPrice(ship?.feeNGN || 0, region)}
                      </span>
                      <span className="text-[11px] text-slate-500">
                        {shippingSpeed === 'express' ? 'Express Courier' : 'Standard Tracked'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* 3. Payment Method */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#0B1A33] text-xs font-bold text-white">
                3
              </span>
              <h2 className="font-display text-base font-bold text-[#0B1A33]">
                Payment Method ({region.currency})
              </h2>
            </div>

            <div className="space-y-3">
              {paymentOptions.map((opt) => {
                const Icon = opt.icon;
                const active = paymentMethod === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setPaymentMethod(opt.id)}
                    className={`flex w-full items-start justify-between gap-4 rounded-2xl border p-4 text-left transition-all ${
                      active
                        ? 'border-blue-600 bg-blue-50/50 ring-2 ring-blue-600/15'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0B1A33] text-white">
                        <Icon className="h-4 w-4" />
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-bold text-[#0B1A33]">{opt.name}</span>
                          <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-bold text-blue-700">
                            {opt.badge}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-slate-600">{opt.subtitle}</p>
                      </div>
                    </div>
                    <div
                      className={`mt-1 h-4 w-4 shrink-0 rounded-full border-2 ${
                        active ? 'border-blue-600 bg-blue-600' : 'border-slate-300'
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3 text-[11px] text-slate-600">
              <Lock className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
              <span>
                ORYVANTA never collects or stores raw card numbers. In production (Phase 10),
                selecting Paystack or Flutterwave opens their official hosted verification flow and
                confirms orders only after backend signature verification.
              </span>
            </div>
          </section>
        </div>

        {/* Right Summary */}
        <aside className="lg:col-span-4">
          <div className="sticky top-36 space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="border-b border-slate-100 pb-3 font-display text-lg font-extrabold text-[#0B1A33]">
              Final Order Review
            </h2>

            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal ({cartItems.reduce((s, i) => s + i.quantity, 0)} items)</span>
                <span className="font-semibold text-[#0B1A33]">
                  {formatPrice(subtotalNGN, region)}
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Multi-Vendor Delivery</span>
                <span className="font-semibold text-[#0B1A33]">
                  {shippingNGN === 0 ? 'FREE' : formatPrice(shippingNGN, region)}
                </span>
              </div>
              {discountNGN > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Discount ({appliedPromo?.code})</span>
                  <span className="font-bold">-{formatPrice(discountNGN, region)}</span>
                </div>
              )}
              <div className="flex items-baseline justify-between border-t border-slate-200 pt-3">
                <span className="font-display text-sm font-bold text-[#0B1A33]">Total Due</span>
                <span className="font-display text-2xl font-extrabold text-[#0B1A33]">
                  {formatPrice(totalNGN, region)}
                </span>
              </div>
            </div>

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] py-3.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#0B1A33]"
            >
              Confirm &amp; Place Order
            </button>

            <div className="flex items-center gap-2 text-[11px] text-slate-500">
              <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
              <span>7-Day Buyer Protection &amp; Escrow Order Guarantee</span>
            </div>
          </div>
        </aside>
      </form>
    </main>
  );
}
