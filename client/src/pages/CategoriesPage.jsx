import { useCatalog } from '../context/CatalogContext';
import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Layers } from 'lucide-react';
import CategoryIcon from '../components/common/CategoryIcon';
import { CATEGORIES } from '../data/mockMarketplaceData';

export default function CategoriesPage() {
  const { products: ALL_PRODUCTS } = useCatalog();

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header Banner */}
      <div className="mb-8 rounded-3xl bg-gradient-to-r from-[#060F1E] via-[#0B1A33] to-[#1D4ED8] p-7 text-white shadow-md sm:p-10">
        <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-blue-200">
          <Layers className="h-3.5 w-3.5" />
          15 Marketplace Departments
        </div>
        <h1 className="mt-3 font-display text-3xl font-extrabold sm:text-4xl">
          All ORYVANTA Categories
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-200 sm:text-base">
          Explore verified products across electronics, fashion, home living, groceries, and more —
          sourced from trusted Nigerian and international sellers.
        </p>
      </div>

      {/* Category Cards Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {CATEGORIES.map((category) => {
          const itemCount = ALL_PRODUCTS.filter(
            (product) => product.categorySlug === category.slug
          ).length;

          return (
            <div
              key={category.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md"
            >
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
                    <CategoryIcon name={category.icon} className="h-6 w-6" />
                  </div>
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                    {itemCount} {itemCount === 1 ? 'product' : 'products'}
                  </span>
                </div>

                <h2 className="mt-4 font-display text-lg font-bold text-[#0B1A33]">
                  {category.name}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  {category.description}
                </p>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {category.subcategories.map((sub) => (
                    <Link
                      key={sub}
                      to={`/search?q=${encodeURIComponent(sub)}`}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-700 transition-colors hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                    >
                      {sub}
                    </Link>
                  ))}
                </div>
              </div>

              <Link
                to={`/category/${category.slug}`}
                className="mt-5 inline-flex items-center justify-between rounded-xl bg-[#0B1A33] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#1D4ED8]"
              >
                <span>Browse {category.name}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          );
        })}
      </div>
    </main>
  );
}
