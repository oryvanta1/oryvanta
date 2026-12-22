import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, CheckCircle2, MapPin, PackageCheck, Store, Truck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { formatPrice } from '../utils/currency';

export default function OrderConfirmationPage({ lastOrder, region }) {
  const location = useLocation();
  const { isAuthenticated } = useAuth();
  const order = location.state?.order || lastOrder;

  if (!order) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-extrabold text-[#0B1A33]">
          No recent order found
        </h1>
        <Link
          to="/"
          className="mt-5 inline-block rounded-xl bg-[#0B1A33] px-5 py-3 text-xs font-bold text-white"
        >
          Return to Homepage
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-md">
        <div className="bg-gradient-to-r from-[#060F1E] via-[#0B1A33] to-[#1D4ED8] p-8 text-white">
          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-200">
            <CheckCircle2 className="h-4 w-4 text-emerald-300" />
            Order Confirmed
          </div>
          <h1 className="mt-3 font-display text-2xl font-extrabold sm:text-3xl">
            Thank you for shopping with ORYVANTA!
          </h1>
          <p className="mt-1 text-sm text-slate-200">
            Order Reference:{' '}
            <span className="font-mono font-bold text-white">{order.id}</span> • Payment Method:{' '}
            <strong>{order.paymentMethod}</strong>
          </p>
          <p className="mt-2 rounded-xl bg-white/10 px-3.5 py-2 text-xs text-blue-100">
            {order.paymentVerifiedNote}
          </p>
        </div>

        <div className="space-y-6 p-6 sm:p-8">
          {/* Delivery Destination */}
          <div className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 text-xs">
            <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-blue-600" />
            <div>
              <p className="font-bold text-[#0B1A33]">
                Delivering to {order.deliveryAddress.recipientName}
              </p>
              <p className="mt-0.5 text-slate-600">
                {order.deliveryAddress.street}, {order.deliveryAddress.city},{' '}
                {order.deliveryAddress.state}, {order.deliveryAddress.country}
              </p>
              <p className="mt-0.5 text-slate-500">{order.deliveryAddress.phone}</p>
            </div>
          </div>

          {/* Per-Seller Shipments */}
          <div>
            <h2 className="mb-3 flex items-center gap-2 font-display text-base font-bold text-[#0B1A33]">
              <Truck className="h-4 w-4 text-blue-600" />
              Multi-Vendor Shipment Breakdown ({order.shipments.length})
            </h2>
            <div className="space-y-3">
              {order.shipments.map((shipment) => (
                <div
                  key={shipment.shipmentId}
                  className="rounded-2xl border border-slate-200 p-4 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
                    <div className="flex items-center gap-2 font-bold text-[#0B1A33]">
                      <Store className="h-4 w-4 text-blue-600" />
                      <span>{shipment.sellerName}</span>
                      <span className="font-mono text-[11px] font-normal text-slate-500">
                        ({shipment.shipmentId})
                      </span>
                    </div>
                    <span className="rounded-full bg-blue-50 px-2.5 py-0.5 font-semibold text-blue-700">
                      ETA: {shipment.estimatedArrival}
                    </span>
                  </div>

                  <ul className="mt-3 space-y-1.5">
                    {shipment.items.map((item) => (
                      <li
                        key={`${item.id}-${item.variationKey || 'default'}`}
                        className="flex justify-between gap-4 text-slate-700"
                      >
                        <span>
                          {item.quantity}x {item.name}
                        </span>
                        <span className="font-semibold text-[#0B1A33]">
                          {formatPrice((item.unitPriceNGN ?? item.priceNGN) * item.quantity, region)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          {/* Totals Summary */}
          <div className="space-y-2 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 text-xs">
            <div className="flex justify-between text-slate-600">
              <span>Items Subtotal</span>
              <span className="font-semibold text-[#0B1A33]">
                {formatPrice(order.subtotalNGN, region)}
              </span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Delivery Fees</span>
              <span className="font-semibold text-[#0B1A33]">
                {order.shippingNGN === 0 ? 'FREE' : formatPrice(order.shippingNGN, region)}
              </span>
            </div>
            {order.discountNGN > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Promo Discount ({order.promoCode})</span>
                <span className="font-bold">-{formatPrice(order.discountNGN, region)}</span>
              </div>
            )}
            <div className="flex items-baseline justify-between border-t border-slate-200 pt-2.5">
              <span className="font-display text-sm font-bold text-[#0B1A33]">Total Paid / Due</span>
              <span className="font-display text-xl font-extrabold text-[#0B1A33]">
                {formatPrice(order.totalNGN, region)}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            {isAuthenticated && (
              <Link
                to="/account/orders"
                className="inline-flex items-center gap-2 rounded-xl bg-[#0B1A33] px-5 py-3 text-xs font-bold text-white hover:bg-[#1D4ED8]"
              >
                <PackageCheck className="h-4 w-4" />
                View in Order History
              </Link>
            )}
            <Link
              to="/categories"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              Continue Shopping <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
