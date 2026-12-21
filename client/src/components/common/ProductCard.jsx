import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { BadgeCheck, Check, Heart, ShoppingCart, Star, Truck } from 'lucide-react';
import { formatPrice } from '../../utils/currency';

export default function ProductCard({
  product,
  region,
  isWishlisted = false,
  onToggleWishlist,
  onAddToCart,
  showStockProgress = false,
  layout = 'grid',
}) {
  const [added, setAdded] = useState(false);
  const [imageError, setImageError] = useState(false);

  const discountPercent =
    product.previousPriceNGN && product.previousPriceNGN > product.priceNGN
      ? Math.round(
          ((product.previousPriceNGN - product.priceNGN) / product.previousPriceNGN) * 100
        )
      : 0;

  const stockPercent =
    showStockProgress && product.totalStock
      ? Math.max(8, Math.min(100, Math.round((product.stock / product.totalStock) * 100)))
      : 0;

  const handleAdd = (e) => {
    e.preventDefault();
    onAddToCart(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 1400);
  };

  const isList = layout === 'list';

  return (
    <div
      className={`group flex overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs transition-all duration-200 hover:border-blue-200 hover:shadow-lg ${
        isList ? 'flex-col sm:flex-row' : 'flex-col hover:-translate-y-0.5'
      }`}
    >
      {/* Image Area */}
      <div
        className={`relative overflow-hidden bg-slate-100 ${
          isList ? 'aspect-[4/3] w-full sm:aspect-auto sm:w-56 sm:shrink-0' : 'aspect-[4/3] w-full'
        }`}
      >
        <Link to={`/product/${product.id}`} className="block h-full w-full">
          {!imageError ? (
            <img
              src={product.image}
              alt={product.name}
              onError={() => setImageError(true)}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-100 to-blue-50 p-4 text-center text-xs font-medium text-slate-500">
              {product.category}
            </div>
          )}
        </Link>

        {/* Top Badges */}
        <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-1.5">
          {discountPercent > 0 && (
            <span className="rounded-lg bg-[#0B1A33] px-2 py-1 text-[11px] font-bold text-white shadow-xs">
              -{discountPercent}%
            </span>
          )}
          {product.badge && (
            <span className="rounded-lg bg-blue-600 px-2 py-1 text-[11px] font-semibold text-white shadow-xs">
              {product.badge}
            </span>
          )}
        </div>

        {/* Wishlist Toggle */}
        <button
          type="button"
          onClick={() => onToggleWishlist(product.id)}
          aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className={`absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full shadow-sm backdrop-blur-xs transition-all ${
            isWishlisted
              ? 'bg-rose-500 text-white'
              : 'bg-white/90 text-slate-600 hover:bg-white hover:text-rose-500'
          }`}
        >
          <Heart className={`h-4 w-4 ${isWishlisted ? 'fill-current' : ''}`} />
        </button>
      </div>

      {/* Content Area */}
      <div className={`flex flex-1 flex-col p-4 ${isList ? 'sm:justify-between sm:p-5' : ''}`}>
        <div>
          <div className="mb-1.5 flex items-center justify-between gap-2 text-[11px]">
            <Link
              to={`/category/${product.categorySlug}`}
              className="truncate font-medium text-blue-700 hover:underline"
            >
              {product.category}
            </Link>
            <span className="inline-flex shrink-0 items-center gap-1 text-slate-500">
              <span className="max-w-[120px] truncate">{product.seller}</span>
              {product.sellerVerified && (
                <BadgeCheck className="h-3.5 w-3.5 text-blue-600" title="Verified Seller" />
              )}
            </span>
          </div>

          <Link
            to={`/product/${product.id}`}
            className={`mb-2 font-semibold leading-snug text-slate-900 transition-colors hover:text-blue-700 ${
              isList ? 'block text-base' : 'line-clamp-2 min-h-[2.5rem] text-sm'
            }`}
          >
            {product.name}
          </Link>

          <div className="mb-3 flex flex-wrap items-center gap-3 text-xs">
            <div className="flex items-center gap-1">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              <span className="font-semibold text-slate-800">{product.rating}</span>
              <span className="text-slate-400">({product.reviewsCount})</span>
            </div>
            {product.freeShipping && (
              <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                <Truck className="h-3 w-3" />
                Free delivery
              </span>
            )}
            {isList && product.shipsFrom && (
              <span className="text-[11px] text-slate-500">Ships from {product.shipsFrom}</span>
            )}
          </div>

          {showStockProgress && product.totalStock && (
            <div className="mb-3">
              <div className="mb-1 flex items-center justify-between text-[11px]">
                <span className="font-medium text-slate-600">{product.stock} left</span>
                <span className="text-slate-400">Selling fast</span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-blue-600 to-indigo-600"
                  style={{ width: `${stockPercent}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Pricing + Action */}
        <div
          className={`mt-auto pt-2 ${
            isList ? 'flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between' : ''
          }`}
        >
          <div className={`flex items-baseline gap-2 ${isList ? '' : 'mb-3'}`}>
            <span className="font-display text-lg font-extrabold text-[#0B1A33]">
              {formatPrice(product.priceNGN, region)}
            </span>
            {product.previousPriceNGN && product.previousPriceNGN > product.priceNGN && (
              <span className="text-xs text-slate-400 line-through">
                {formatPrice(product.previousPriceNGN, region)}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={handleAdd}
            className={`flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition-all ${
              isList ? 'sm:w-auto sm:px-6' : 'w-full'
            } ${added ? 'bg-emerald-600 text-white' : 'bg-[#0B1A33] text-white hover:bg-[#1D4ED8]'}`}
          >
            {added ? (
              <>
                <Check className="h-4 w-4" />
                Added to Cart
              </>
            ) : (
              <>
                <ShoppingCart className="h-4 w-4" />
                Add to Cart
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
