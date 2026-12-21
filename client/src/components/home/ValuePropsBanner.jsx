import React from 'react';
import { Globe2, Lock, RefreshCw, Truck } from 'lucide-react';

const VALUE_PROPS = [
  {
    icon: () => <Lock className="h-5 w-5" />,
    title: 'Verified Payments',
    description: 'Secured via Paystack & Flutterwave with backend payment verification.',
  },
  {
    icon: () => <Truck className="h-5 w-5" />,
    title: 'Tracked Delivery',
    description: 'Live dispatch updates across Nigeria and international corridors.',
  },
  {
    icon: () => <Globe2 className="h-5 w-5" />,
    title: 'Multi-Currency Ready',
    description: 'Shop transparently in NGN, USD, GBP, EUR, GHS, and KES.',
  },
  {
    icon: () => <RefreshCw className="h-5 w-5" />,
    title: '7-Day Buyer Protection',
    description: 'Structured return, refund, and dispute protection on eligible orders.',
  },
];

export default function ValuePropsBanner() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:grid-cols-2 lg:grid-cols-4">
        {VALUE_PROPS.map((item) => (
          <div key={item.title} className="flex items-start gap-3.5 p-2">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#0B1A33] text-blue-300">
              {item.icon()}
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#0B1A33]">{item.title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">{item.description}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
