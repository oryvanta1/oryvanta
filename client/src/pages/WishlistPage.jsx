import { useCatalog } from '../context/CatalogContext';
import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Heart, ShoppingCart, Trash2 } from 'lucide-react';
import ProductCard from '../components/common/ProductCard';
import {} from '../data/mockMarketplaceData';

export default function WishlistPage({
  region,
  wishlistIds,
  onToggleWishlist,
  onClearWishlist,
  onAddToCart,
}) {
  const { products: ALL_PRODUCTS } = useCatalog();
  const savedProducts = ALL_PRODUCTS.filter((p) => wishlistIds.includes(p.id));

  const handleMoveAllToCart = () => {
    savedProducts.forEach((product) => onAddToCart(product, 1));
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col justify-between gap-4 rounded-3xl border border-slate-200 bg-slate-50/70 p-6 sm:flex-row sm:items-center">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-rose-600">
            <Heart className="h-4 w-4 fill-rose-500 text-rose-500" />
            Saved Items
          </div>
          <h1 className="mt-1 font-display text-2xl font-extrabold text-[#0B1A33] sm:text-3xl">
            My Wishlist ({savedProducts.length})
          </h1>
          <p className="mt-1 text-xs text-slate-600 sm:text-sm">
            Keep track of products you love across verified sellers and move them to your cart
            anytime.
          </p>
        </div>

        {savedProducts.length > 0 && (
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleMoveAllToCart}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0B1A33] px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#1D4ED8]"
            >
              <ShoppingCart className="h-4 w-4" />
              Add All to Cart
            </button>
            <button
              type="button"
              onClick={onClearWishlist}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              <Trash2 className="h-3.5 w-3.5 text-rose-600" />
              Clear Wishlist
            </button>
          </div>
        )}
      </div>

      {savedProducts.length > 0 ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {savedProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              region={region}
              isWishlisted
              onToggleWishlist={onToggleWishlist}
              onAddToCart={onAddToCart}
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-slate-50 px-6 py-16 text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-500">
            <Heart className="h-7 w-7" />
          </div>
          <h2 className="font-display text-xl font-bold text-[#0B1A33]">Your wishlist is empty</h2>
          <p className="mt-2 max-w-md text-sm text-slate-600">
            Tap the heart icon on any product card or product page to save items for later.
          </p>
          <Link
            to="/categories"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#0B1A33] px-5 py-3 text-xs font-bold text-white hover:bg-[#1D4ED8]"
          >
            Explore Products <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      )}
    </main>
  );
}
