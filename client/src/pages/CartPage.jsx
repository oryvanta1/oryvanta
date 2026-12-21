import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Store,
  Tag,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import { formatPrice } from '../utils/currency';
import { PROMO_CODES, calculateCartTotals } from '../utils/pricing';

export default function CartPage({
  cartItems,
  region,
  promoCode,
  onApplyPromoCode,
  shippingSpeed,
  onChangeShippingSpeed,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
}) {
  const navigate = useNavigate();
  const [promoInput, setPromoInput] = useState(promoCode || '');
  const [promoError, setPromoError] = useState('');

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

  const handleApplyPromo = (e) => {
    e.preventDefault();
    const normalized = promoInput.trim().toUpperCase();
    if (!normalized) return;
    if (!PROMO_CODES[normalized]) {
      setPromoError('Invalid code. Try ORYVANTA10, WELCOME5000, or FREESHIP.');
      return;
    }
    setPromoError('');
    onApplyPromoCode(normalized);
  };

  const handleRemovePromo = () => {
    setPromoInput('');
    setPromoError('');
    onApplyPromoCode('');
  };

  if (cartItems.length === 0) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-16 text-center sm:px-6">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
          <ShoppingBag className="h-8 w-8" />
        </div>
        <h1 className="font-display text-2xl font-extrabold text-[#0B1A33] sm:text-3xl">
          Your ORYVANTA cart is empty
        </h1>
        <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
          Explore verified Nigerian and international sellers across 15 categories and add items to
          begin checkout.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link
            to="/categories"
            className="inline-flex items-center gap-2 rounded-xl bg-[#0B1A33] px-6 py-3 text-xs font-bold text-white hover:bg-[#1D4ED8]"
          >
            Browse Categories <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            to="/search?filter=flash"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            View Flash Sales
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-blue-700">
            Multi-Vendor Cart
          </span>
          <h1 className="mt-1 font-display text-2xl font-extrabold text-[#0B1A33] sm:text-3xl">
            Shopping Cart ({cartItems.reduce((sum, i) => sum + i.quantity, 0)} items)
          </h1>
          <p className="mt-1 text-xs text-slate-600">
            Items from {sellerGroups.length} independent seller(s) are grouped below for clear
            delivery calculation.
          </p>
        </div>
        <button
          type="button"
          onClick={onClearCart}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-600 hover:underline"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Clear Cart
        </button>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: Seller-Grouped Cart Items */}
        <div className="space-y-6 lg:col-span-8">
          {sellerGroups.map((group) => {
            const sellerShip = shippingBreakdown.find(
              (s) => s.sellerId === group.sellerId || s.sellerName === group.sellerName
            );

            return (
              <div
                key={group.sellerId || group.sellerName}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
              >
                {/* Seller Group Header */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/80 px-5 py-3.5">
                  <div className="flex items-center gap-2 text-xs">
                    <Store className="h-4 w-4 text-blue-700" />
                    <Link
                      to={`/seller/store/${group.sellerId}`}
                      className="font-display text-sm font-bold text-[#0B1A33] hover:text-blue-700"
                    >
                      {group.sellerName}
                    </Link>
                    {group.sellerVerified && (
                      <BadgeCheck className="h-4 w-4 text-blue-600" title="Verified Seller" />
                    )}
                    <span className="text-slate-400">•</span>
                    <span className="text-slate-500">Ships from {group.shipsFrom}</span>
                  </div>

                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold">
                    <Truck className="h-3.5 w-3.5 text-slate-500" />
                    <span className="text-slate-600">Delivery:</span>
                    <span className={sellerShip?.feeNGN === 0 ? 'text-emerald-700' : 'text-[#0B1A33]'}>
                      {sellerShip?.feeNGN === 0
                        ? 'FREE'
                        : formatPrice(sellerShip?.feeNGN || 0, region)}
                    </span>
                  </div>
                </div>

                {/* Items inside Seller Group */}
                <div className="divide-y divide-slate-100">
                  {group.items.map((item) => {
                    const variationEntries = Object.entries(item.selectedVariations || {});
                    return (
                      <div
                        key={`${item.id}-${item.variationKey || 'default'}`}
                        className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="flex items-start gap-4">
                          <Link
                            to={`/product/${item.id}`}
                            className="h-20 w-24 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-100"
                          >
                            <img
                              src={item.image}
                              alt={item.name}
                              className="h-full w-full object-cover"
                            />
                          </Link>

                          <div className="min-w-0">
                            <Link
                              to={`/product/${item.id}`}
                              className="text-sm font-bold text-[#0B1A33] hover:text-blue-700"
                            >
                              {item.name}
                            </Link>
                            <p className="mt-0.5 text-xs text-slate-500">{item.category}</p>

                            {variationEntries.length > 0 && (
                              <div className="mt-1.5 flex flex-wrap gap-1.5">
                                {variationEntries.map(([k, v]) => (
                                  <span
                                    key={k}
                                    className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700"
                                  >
                                    {k}: {v}
                                  </span>
                                ))}
                              </div>
                            )}

                            <div className="mt-2 flex items-baseline gap-2">
                              <span className="font-display text-sm font-extrabold text-[#0B1A33]">
                                {formatPrice(item.priceNGN, region)}
                              </span>
                              <span className="text-[11px] text-slate-400">each</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                          {/* Quantity Stepper */}
                          <div className="inline-flex items-center rounded-xl border border-slate-300 bg-white">
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateQuantity(item.id, item.variationKey, item.quantity - 1)
                              }
                              aria-label="Decrease quantity"
                              className="p-2 text-slate-600 hover:text-[#0B1A33]"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="w-8 text-center text-xs font-bold text-[#0B1A33]">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateQuantity(
                                  item.id,
                                  item.variationKey,
                                  Math.min(item.stock || 99, item.quantity + 1)
                                )
                              }
                              aria-label="Increase quantity"
                              className="p-2 text-slate-600 hover:text-[#0B1A33]"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <div className="flex items-center gap-3">
                            <span className="font-display text-base font-extrabold text-[#0B1A33]">
                              {formatPrice(item.priceNGN * item.quantity, region)}
                            </span>
                            <button
                              type="button"
                              onClick={() => onRemoveItem(item.id, item.variationKey)}
                              aria-label="Remove product"
                              className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Right: Order Summary */}
        <aside className="lg:col-span-4">
          <div className="sticky top-36 space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="border-b border-slate-100 pb-3 font-display text-lg font-extrabold text-[#0B1A33]">
              Order Summary
            </h2>

            {/* Delivery Speed */}
            <div>
              <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500">
                Delivery Speed ({region.country})
              </label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'standard', label: 'Standard', hint: region.code === 'NG' ? '2–3 days' : '5–8 days' },
                  { id: 'express', label: 'Express', hint: region.code === 'NG' ? '24–48 hrs' : '2–4 days' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onChangeShippingSpeed(opt.id)}
                    className={`rounded-xl border p-2.5 text-left transition-all ${
                      shippingSpeed === opt.id
                        ? 'border-blue-600 bg-blue-50/70 text-[#0B1A33]'
                        : 'border-slate-200 text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    <div className="text-xs font-bold">{opt.label}</div>
                    <div className="text-[11px] text-slate-500">{opt.hint}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Discount / Promo Code */}
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500">
                Discount Code
              </label>
              {appliedPromo ? (
                <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs">
                  <div className="flex items-center gap-2 font-semibold text-emerald-800">
                    <Tag className="h-3.5 w-3.5" />
                    <span>
                      {appliedPromo.code} ({appliedPromo.label})
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleRemovePromo}
                    aria-label="Remove promo code"
                    className="text-emerald-700 hover:text-emerald-950"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApplyPromo} className="flex gap-2">
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="Try ORYVANTA10"
                    className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-xs uppercase focus:border-blue-600 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="rounded-xl bg-[#0B1A33] px-4 py-2 text-xs font-bold text-white hover:bg-[#1D4ED8]"
                  >
                    Apply
                  </button>
                </form>
              )}
              {promoError && <p className="mt-1.5 text-[11px] text-rose-600">{promoError}</p>}
              {!appliedPromo && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {Object.keys(PROMO_CODES).map((code) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => {
                        setPromoInput(code);
                        setPromoError('');
                        onApplyPromoCode(code);
                      }}
                      className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-semibold text-slate-600 hover:bg-blue-50 hover:text-blue-700"
                    >
                      {code}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Totals Breakdown */}
            <div className="space-y-2.5 border-t border-slate-100 pt-4 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Items Subtotal</span>
                <span className="font-semibold text-[#0B1A33]">
                  {formatPrice(subtotalNGN, region)}
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Delivery ({sellerGroups.length} seller shipment(s))</span>
                <span className="font-semibold text-[#0B1A33]">
                  {shippingNGN === 0 ? 'FREE' : formatPrice(shippingNGN, region)}
                </span>
              </div>
              {discountNGN > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Promo Discount ({appliedPromo?.code})</span>
                  <span className="font-bold">-{formatPrice(discountNGN, region)}</span>
                </div>
              )}
              <div className="flex items-baseline justify-between border-t border-slate-200 pt-3">
                <span className="font-display text-sm font-bold text-[#0B1A33]">Final Total</span>
                <span className="font-display text-xl font-extrabold text-[#0B1A33]">
                  {formatPrice(totalNGN, region)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate('/checkout')}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] py-3.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#0B1A33]"
            >
              Proceed to Checkout
              <ArrowRight className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-2 rounded-xl bg-slate-50 p-3 text-[11px] text-slate-600">
              <ShieldCheck className="h-4 w-4 shrink-0 text-blue-600" />
              <span>Secured checkout via Paystack &amp; Flutterwave. Never stores raw card data.</span>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
