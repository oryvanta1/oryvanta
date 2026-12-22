import React from 'react';
import HeroSection from '../components/home/HeroSection';
import CategoryStrip from '../components/home/CategoryStrip';
import FlashSalesSection from '../components/home/FlashSalesSection';
import ProductSection from '../components/home/ProductSection';
import FeaturedSellers from '../components/home/FeaturedSellers';
import ValuePropsBanner from '../components/home/ValuePropsBanner';
import { useCatalog } from '../context/CatalogContext';

export default function HomePage({
  region,
  wishlistIds,
  onToggleWishlist,
  onAddToCart,
}) {
  const { products, loading, error, refresh } = useCatalog();
  const FLASH_SALE_PRODUCTS = products.filter(p => p.sections.includes('flash'));
  const BEST_SELLING_PRODUCTS = [...products].sort((a, b) => (b.soldCount || 0) - (a.soldCount || 0)).slice(0, 8);
  const RECOMMENDED_PRODUCTS = products.filter(p => p.sections.includes('recommended')).slice(0, 8);
  const NEW_ARRIVALS = [...products].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 8);
  return (
    <main className="bg-white">
      <HeroSection />
      <CategoryStrip />

      {loading && <p className="mx-auto max-w-7xl p-4">Loading catalogue…</p>}
      {error && <div className="mx-auto max-w-7xl p-4">{error} <button onClick={refresh} className="text-blue-700 underline">Retry</button></div>}
      {!loading && !error && products.length === 0 && <p className="mx-auto max-w-7xl p-4">No products have been published yet.</p>}
      {FLASH_SALE_PRODUCTS.length > 0 && <FlashSalesSection
        products={FLASH_SALE_PRODUCTS}
        region={region}
        wishlistIds={wishlistIds}
        onToggleWishlist={onToggleWishlist}
        onAddToCart={onAddToCart}
      />}

      <ProductSection
        eyebrow="Most Popular"
        title="Best-Selling Products"
        viewAllHref="/search?sort=best-selling"
        products={BEST_SELLING_PRODUCTS}
        region={region}
        wishlistIds={wishlistIds}
        onToggleWishlist={onToggleWishlist}
        onAddToCart={onAddToCart}
      />

      {/* Mid-page Promotional Banner */}
      <section className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-gradient-to-r from-[#0B1A33] via-[#11264A] to-[#1D4ED8] p-7 text-white shadow-md sm:flex-row sm:items-center sm:p-10">
          <div className="max-w-2xl">
            <span className="inline-block rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-blue-200">
              ORYVANTA Business &amp; International
            </span>
            <h2 className="mt-3 font-display text-2xl font-extrabold sm:text-3xl">
              Seamless Cross-Border Shopping &amp; Multi-Vendor Checkout
            </h2>
            <p className="mt-2 text-sm text-slate-200">
              Buy from multiple Nigerian and international stores in one unified cart with transparent
              currency conversion and verified Paystack or Flutterwave checkout.
            </p>
          </div>
          <a
            href="#recommended"
            className="shrink-0 rounded-xl bg-white px-6 py-3 text-sm font-bold text-[#0B1A33] transition-colors hover:bg-blue-50"
          >
            Browse Curated Picks
          </a>
        </div>
      </section>

      <div id="recommended">
        <ProductSection
          eyebrow="Picked for You"
          title="Recommended Products"
          viewAllHref="/search?sort=recommended"
          products={RECOMMENDED_PRODUCTS}
          region={region}
          wishlistIds={wishlistIds}
          onToggleWishlist={onToggleWishlist}
          onAddToCart={onAddToCart}
        />
      </div>

      <ProductSection
        eyebrow="Just Landed"
        title="New Arrivals"
        viewAllHref="/search?sort=newest"
        products={NEW_ARRIVALS}
        region={region}
        wishlistIds={wishlistIds}
        onToggleWishlist={onToggleWishlist}
        onAddToCart={onAddToCart}
      />

      <FeaturedSellers products={products} />
      <ValuePropsBanner />
    </main>
  );
}
