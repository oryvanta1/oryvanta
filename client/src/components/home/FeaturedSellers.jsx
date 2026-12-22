import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BadgeCheck, MapPin, Star } from 'lucide-react';


export default function FeaturedSellers({ products = [] }) {
  const FEATURED_SELLERS = [...new Map(products.filter(p => p.sellerId).map(p => [p.sellerId, p.sellerProfile])).values()].slice(0, 5).map(s => ({
    ...s, specialty: 'Marketplace seller', badge: 'Marketplace seller', reviews: s.reviewsCount || 0,
    productsCount: products.filter(p => p.sellerId === s.id).length
  }));
  if (!FEATURED_SELLERS.length) return null;
  return (
    <section className="bg-slate-50/90 py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-blue-700">
              Trusted Multi-Vendor Ecosystem
            </span>
            <h2 className="mt-1 font-display text-2xl font-extrabold text-[#0B1A33]">
              Featured Sellers
            </h2>
          </div>
          <Link
            to="/seller/register"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:underline"
          >
            Open your store on ORYVANTA <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {FEATURED_SELLERS.map((seller) => (
            <Link
              key={seller.id}
              to={`/seller/store/${seller.id}`}
              className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md"
            >
              <div>
                <div className="mb-4 flex items-center justify-between">
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-2xl font-display text-base font-extrabold shadow-xs ${seller.color}`}
                  >
                    {seller.initials}
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-blue-700">
                    <BadgeCheck className="h-3.5 w-3.5" />
                    {seller.badge}
                  </span>
                </div>

                <h3 className="font-display text-base font-bold text-[#0B1A33] group-hover:text-blue-700">
                  {seller.name}
                </h3>
                <p className="mt-1 text-xs text-slate-600">{seller.specialty}</p>
              </div>

              <div className="mt-4 border-t border-slate-100 pt-3">
                <div className="flex items-center gap-1.5 text-xs text-slate-500">
                  <MapPin className="h-3.5 w-3.5 text-slate-400" />
                  <span className="truncate">{seller.location}</span>
                </div>
                <div className="mt-2 flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1 font-semibold text-slate-800">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    {seller.rating} ({seller.reviews})
                  </span>
                  <span className="text-slate-500">{seller.productsCount} items</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
