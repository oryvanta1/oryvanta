import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import ProductCard from '../common/ProductCard';

export default function ProductSection({
  eyebrow,
  title,
  viewAllHref = '/categories',
  products,
  region,
  wishlistIds,
  onToggleWishlist,
  onAddToCart,
}) {
  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          {eyebrow && (
            <span className="text-xs font-semibold uppercase tracking-wider text-blue-700">
              {eyebrow}
            </span>
          )}
          <h2 className="mt-1 font-display text-2xl font-extrabold text-[#0B1A33]">{title}</h2>
        </div>
        <Link
          to={viewAllHref}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:underline"
        >
          Explore more <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {products.map((product) => (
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
    </section>
  );
}
