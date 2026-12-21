import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ShieldCheck, Store } from 'lucide-react';
import BrandLogo from '../common/BrandLogo';

export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl lg:grid-cols-12">
        {/* Left Navy Value Panel */}
        <div className="flex flex-col justify-between bg-gradient-to-br from-[#060F1E] via-[#0B1A33] to-[#1D4ED8] p-8 text-white lg:col-span-5 lg:p-10">
          <div>
            <BrandLogo dark showTagline />
            <h1 className="mt-8 font-display text-2xl font-extrabold leading-tight sm:text-3xl">
              {title}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-200">{subtitle}</p>

            <ul className="mt-8 space-y-3.5 text-xs text-slate-200">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-blue-300" />
                <span>Track multi-seller orders across Nigeria and global routes in real time.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-blue-300" />
                <span>Manage saved delivery addresses, wishlists, and currency preferences.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-blue-300" />
                <span>Protected checkout powered by Paystack and Flutterwave verification.</span>
              </li>
            </ul>
          </div>

          <div className="mt-10 rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-xs">
            <div className="flex items-center gap-2 text-xs font-bold text-blue-200">
              <Store className="h-4 w-4" />
              Want to sell on ORYVANTA?
            </div>
            <p className="mt-1 text-xs text-slate-200">
              Merchant accounts use a dedicated seller onboarding portal separate from customer
              accounts.
            </p>
            <Link
              to="/seller/register"
              className="mt-2.5 inline-block text-xs font-bold text-white underline hover:text-blue-200"
            >
              Go to Seller Registration &rarr;
            </Link>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="flex flex-col justify-center p-7 sm:p-10 lg:col-span-7">
          <div className="mx-auto w-full max-w-md">
            {children}
            {footer && <div className="mt-6 border-t border-slate-100 pt-5">{footer}</div>}
          </div>
        </div>
      </div>
    </main>
  );
}
