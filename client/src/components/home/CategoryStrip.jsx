import { useCatalog } from '../../context/CatalogContext';
import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import CategoryIcon from '../common/CategoryIcon';
import { CATEGORIES } from '../../data/mockMarketplaceData';

export default function CategoryStrip() {
  const { products: ALL_PRODUCTS } = useCatalog();

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-blue-700">
            Browse Departments
          </span>
          <h2 className="mt-1 font-display text-2xl font-extrabold text-[#0B1A33]">
            Shop by Category
          </h2>
        </div>
        <Link
          to="/categories"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:underline"
        >
          View all 15 categories
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
        {CATEGORIES.map((category) => {
          const itemCount = ALL_PRODUCTS.filter(
            (p) => p.categorySlug === category.slug
          ).length;

          return (
            <Link
              key={category.id}
              to={`/category/${category.slug}`}
              className="group flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700 transition-colors group-hover:bg-[#1D4ED8] group-hover:text-white">
                <CategoryIcon name={category.icon} className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="truncate text-sm font-semibold text-slate-900 group-hover:text-blue-700">
                  {category.name}
                </div>
                <div className="text-[11px] text-slate-500">
                  {itemCount} featured {itemCount === 1 ? 'item' : 'items'}
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
