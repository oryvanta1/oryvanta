import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { BadgeCheck, ChevronRight, MapPin, Package, Search, Star } from 'lucide-react';
import ProductCard from '../components/common/ProductCard';
import { useCatalog } from '../context/CatalogContext';


export default function StorefrontPage({
  region,
  wishlistIds,
  onToggleWishlist,
  onAddToCart,
}) {
  const { sellerId } = useParams();
  const { products: ALL_PRODUCTS, loading } = useCatalog();
  const seller = ALL_PRODUCTS.find(p => p.sellerId === sellerId)?.sellerProfile;
  const [storeQuery, setStoreQuery] = useState('');

  const sellerProducts = useMemo(() => {
    const q = storeQuery.trim().toLowerCase();
    return ALL_PRODUCTS.filter((p) => {
      if (p.sellerId !== sellerId) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q)
      );
    });
  }, [ALL_PRODUCTS, sellerId, storeQuery]);
  if (loading) return <main className="p-8">Loading store…</main>;
  if (!seller) return <main className="p-8">Store not found. <Link to="/categories">Browse categories</Link></main>;

  return (
    <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-1.5 text-xs text-slate-500">
        <Link to="/" className="hover:text-blue-700">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-semibold text-slate-800">{seller.name}</span>
      </nav>

      {/* Storefront Header Banner */}
      <div className="mb-8 rounded-3xl bg-gradient-to-r from-[#060F1E] via-[#0B1A33] to-[#1D4ED8] p-7 text-white shadow-md sm:p-9">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="flex items-start gap-4">
            <div
              className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-white/20 font-display text-xl font-extrabold shadow-md ${seller.color}`}
            >
              {seller.initials}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-2xl font-extrabold sm:text-3xl">{seller.name}</h1>
                <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-blue-200">
                  <BadgeCheck className="h-3.5 w-3.5" />
                  {seller.badge}
                </span>
              </div>
              <p className="mt-1 text-sm text-slate-200">Marketplace seller</p>
              <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-slate-300">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-blue-300" />
                  {seller.location}
                </span>
                <span className="inline-flex items-center gap-1 font-semibold text-white">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  {seller.rating} ({seller.reviewsCount || 0} reviews)
                </span>
                <span className="inline-flex items-center gap-1">
                  <Package className="h-3.5 w-3.5 text-blue-300" />
                  {sellerProducts.length} catalog items
                </span>
              </div>
            </div>
          </div>

          <div className="relative w-full md:w-72">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={storeQuery}
              onChange={(e) => setStoreQuery(e.target.value)}
              placeholder={`Search inside ${seller.name}...`}
              className="w-full rounded-xl border border-white/20 bg-white/10 py-2.5 pl-10 pr-4 text-xs text-white placeholder-slate-300 backdrop-blur-xs focus:border-white focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Store Products */}
      <div className="mb-5 flex items-center justify-between">
        <h2 className="font-display text-xl font-bold text-[#0B1A33]">
          Store Catalogue ({sellerProducts.length})
        </h2>
        <Link to="/categories" className="text-xs font-semibold text-blue-700 hover:underline">
          Browse all marketplace categories
        </Link>
      </div>

      {sellerProducts.length > 0 ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {sellerProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              region={region}
              isWishlisted={wishlistIds.includes(product.id)}
              onToggleWishlist={onToggleWishlist}
              onAddToCart={onAddToCart}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-12 text-center">
          <p className="text-sm font-medium text-slate-600">
            No products in this store matched &ldquo;{storeQuery}&rdquo;.
          </p>
        </div>
      )}
    </main>
  );
}
