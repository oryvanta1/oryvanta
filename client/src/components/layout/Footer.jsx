import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Mail, ShieldCheck } from 'lucide-react';
import BrandLogo from '../common/BrandLogo';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [error, setError] = useState('');

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    setError('');
    setSubscribed(true);
    setEmail('');
  };

  return (
    <footer className="bg-[#060F1E] text-slate-300">
      {/* Newsletter Strip */}
      <div className="border-b border-slate-800/80 bg-[#0B1A33]">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 py-10 sm:px-6 lg:flex-row lg:items-center lg:px-8">
          <div className="max-w-xl">
            <div className="mb-1 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-blue-400">
              <Mail className="h-4 w-4" />
              ORYVANTA Weekly Dispatch
            </div>
            <h3 className="font-display text-xl font-bold text-white sm:text-2xl">
              Get flash sale alerts, exclusive vouchers &amp; new seller drops.
            </h3>
            <p className="mt-1 text-sm text-slate-300">
              Join shoppers across Nigeria and international markets. Unsubscribe anytime.
            </p>
          </div>

          <div className="w-full max-w-md">
            {subscribed ? (
              <div className="flex items-center gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm font-medium text-emerald-300">
                <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
                <span>You&apos;re subscribed! Watch your inbox for our next flash sale.</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex flex-col gap-2 sm:flex-row">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  className="flex-1 rounded-xl border border-slate-700 bg-[#060F1E] px-4 py-3 text-sm text-white placeholder-slate-400 focus:border-blue-500 focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-[#1D4ED8] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-500"
                >
                  Subscribe
                </button>
              </form>
            )}
            {error && <p className="mt-1.5 text-xs text-rose-400">{error}</p>}
          </div>
        </div>
      </div>

      {/* Main Footer Grid */}
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-14 sm:grid-cols-2 sm:px-6 lg:grid-cols-5 lg:px-8">
        <div className="lg:col-span-2">
          <BrandLogo dark showTagline />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-400">
            ORYVANTA is an international multi-vendor marketplace connecting trusted Nigerian and
            global merchants directly with buyers through secure payments and tracked delivery.
          </p>
          <div className="mt-5 inline-flex items-center gap-2 rounded-xl border border-slate-800 bg-[#0B1A33] px-3.5 py-2 text-xs text-slate-300">
            <ShieldCheck className="h-4 w-4 text-blue-400" />
            <span>Escrow-backed buyer protection on every verified order</span>
          </div>
        </div>

        <div>
          <h4 className="mb-4 text-xs font-semibold uppercase tracking-wider text-white">
            Marketplace
          </h4>
          <ul className="space-y-2.5 text-sm">
            <li>
              <Link to="/categories" className="hover:text-white">
                All Categories
              </Link>
            </li>
            <li>
              <a href="#flash-sales" className="hover:text-white">
                Flash Sales
              </a>
            </li>
            <li>
              <Link to="/search" className="hover:text-white">
                Best Sellers
              </Link>
            </li>
            <li>
              <Link to="/orders/track" className="hover:text-white">
                Track Your Order
              </Link>
            </li>
            <li>
              <Link to="/wishlist" className="hover:text-white">
                Saved Wishlist
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="mb-4 text-xs font-semibold uppercase tracking-wider text-white">
            Sell on ORYVANTA
          </h4>
          <ul className="space-y-2.5 text-sm">
            <li>
              <Link to="/seller/register" className="hover:text-white">
                Register a Seller Store
              </Link>
            </li>
            <li>
              <Link to="/seller/dashboard" className="hover:text-white">
                Seller Dashboard
              </Link>
            </li>
            <li>
              <Link to="/seller/commissions" className="hover:text-white">
                Commissions &amp; Payouts
              </Link>
            </li>
            <li>
              <Link to="/admin" className="hover:text-white">
                Administrator Portal
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="mb-4 text-xs font-semibold uppercase tracking-wider text-white">
            Support &amp; Global
          </h4>
          <ul className="space-y-2.5 text-sm">
            <li>
              <Link to="/help" className="hover:text-white">
                Help Center
              </Link>
            </li>
            <li>
              <Link to="/returns" className="hover:text-white">
                Returns &amp; Refunds
              </Link>
            </li>
            <li>
              <Link to="/shipping" className="hover:text-white">
                Nigeria &amp; Global Shipping
              </Link>
            </li>
            <li>
              <Link to="/privacy" className="hover:text-white">
                Privacy &amp; Security
              </Link>
            </li>
          </ul>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-slate-800/80">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-6 text-xs text-slate-400 sm:flex-row sm:px-6 lg:px-8">
          <p>&copy; {new Date().getFullYear()} ORYVANTA International Marketplace. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-slate-500">Secured by:</span>
            {['Paystack', 'Flutterwave', 'Visa', 'Mastercard', 'Verve'].map((method) => (
              <span
                key={method}
                className="rounded-md border border-slate-800 bg-[#0B1A33] px-2.5 py-1 font-medium text-slate-300"
              >
                {method}
              </span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
