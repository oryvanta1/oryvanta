import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock, Zap } from 'lucide-react';
import ProductCard from '../common/ProductCard';

export default function FlashSalesSection({
  products,
  region,
  wishlistIds,
  onToggleWishlist,
  onAddToCart,
}) {
  // 5h 42m 18s live countdown for Flash Sales
  const [secondsLeft, setSecondsLeft] = useState(5 * 3600 + 42 * 60 + 18);

  useEffect(() => {
    const interval = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 5 * 3600));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const hours = String(Math.floor(secondsLeft / 3600)).padStart(2, '0');
  const minutes = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, '0');
  const seconds = String(secondsLeft % 60).padStart(2, '0');

  return (
    <section id="flash-sales" className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
      <div className="overflow-hidden rounded-3xl border border-blue-100 bg-gradient-to-b from-blue-50/70 to-white p-5 sm:p-7">
        <div className="mb-6 flex flex-col items-start justify-between gap-4 border-b border-blue-100 pb-5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#1D4ED8] text-white shadow-sm">
              <Zap className="h-5 w-5 fill-white" />
            </div>
            <div>
              <h2 className="font-display text-xl font-extrabold text-[#0B1A33] sm:text-2xl">
                Flash Sales
              </h2>
              <p className="text-xs text-slate-600">
                Limited-time verified deals updated every 6 hours
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2 rounded-xl bg-[#0B1A33] px-3.5 py-2 text-white">
              <Clock className="h-4 w-4 text-blue-300" />
              <span className="text-xs font-medium text-slate-300">Ends in:</span>
              <span className="font-mono text-sm font-bold tracking-wider">
                {hours}h : {minutes}m : {seconds}s
              </span>
            </div>

            <Link
              to="/search?filter=flash"
              className="inline-flex items-center gap-1 text-sm font-semibold text-blue-700 hover:underline"
            >
              See all deals <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              region={region}
              isWishlisted={wishlistIds.includes(product.id)}
              onToggleWishlist={onToggleWishlist}
              onAddToCart={onAddToCart}
              showStockProgress
            />
          ))}
        </div>
      </div>
    </section>
  );
}
