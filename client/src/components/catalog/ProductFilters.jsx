import { useCatalog } from '../../context/CatalogContext';
import React from 'react';
import { RotateCcw, Star } from 'lucide-react';
import { CATEGORIES } from '../../data/mockMarketplaceData';
import { formatPrice } from '../../utils/currency';

const PRICE_RANGES = [
  { id: 'all', label: 'Any price', min: 0, max: Infinity },
  { id: 'under-100k', label: null, min: 0, max: 100000 },
  { id: '100k-350k', label: null, min: 100000, max: 350000 },
  { id: '350k-1m', label: null, min: 350000, max: 1000000 },
  { id: 'over-1m', label: null, min: 1000000, max: Infinity },
];

export { PRICE_RANGES };

export default function ProductFilters({
  filters,
  onChangeFilter,
  onResetFilters,
  region,
  hideCategoryList = false,
}) {
  const formatBracketLabel = (bracket) => {
    if (bracket.label) return bracket.label;
    if (bracket.min === 0) return `Under ${formatPrice(bracket.max, region)}`;
    if (bracket.max === Infinity) return `${formatPrice(bracket.min, region)}+`;
    return `${formatPrice(bracket.min, region)} – ${formatPrice(bracket.max, region)}`;
  };

  const { products: ALL_PRODUCTS } = useCatalog();
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-slate-200 pb-3">
        <h2 className="font-display text-sm font-bold uppercase tracking-wider text-[#0B1A33]">
          Filters
        </h2>
        <button
          type="button"
          onClick={onResetFilters}
          className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset
        </button>
      </div>

      {/* Category Filter */}
      {!hideCategoryList && (
        <div>
          <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-slate-500">
            Category
          </h3>
          <div className="max-h-60 space-y-1 overflow-y-auto pr-1">
            <button
              type="button"
              onClick={() => onChangeFilter('category', 'all')}
              className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors ${
                filters.category === 'all'
                  ? 'bg-blue-50 font-semibold text-blue-700'
                  : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              <span>All Departments</span>
              <span className="text-[11px] text-slate-400">{ALL_PRODUCTS.length}</span>
            </button>
            {CATEGORIES.map((cat) => {
              const count = ALL_PRODUCTS.filter((p) => p.categorySlug === cat.slug).length;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => onChangeFilter('category', cat.slug)}
                  className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors ${
                    filters.category === cat.slug
                      ? 'bg-blue-50 font-semibold text-blue-700'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span className="truncate">{cat.name}</span>
                  <span className="text-[11px] text-slate-400">{count}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Price Range */}
      <div>
        <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-slate-500">
          Price ({region.currency})
        </h3>
        <div className="space-y-1.5">
          {PRICE_RANGES.map((bracket) => (
            <label
              key={bracket.id}
              className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1 text-xs text-slate-700 hover:bg-slate-50"
            >
              <input
                type="radio"
                name="priceRange"
                checked={filters.priceRange === bracket.id}
                onChange={() => onChangeFilter('priceRange', bracket.id)}
                className="h-3.5 w-3.5 accent-blue-600"
              />
              <span>{formatBracketLabel(bracket)}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Minimum Rating */}
      <div>
        <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-slate-500">
          Customer Rating
        </h3>
        <div className="space-y-1.5">
          {[
            { value: 0, label: 'All ratings' },
            { value: 4.8, label: '4.8 & up' },
            { value: 4.5, label: '4.5 & up' },
            { value: 4.0, label: '4.0 & up' },
          ].map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => onChangeFilter('minRating', option.value)}
              className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors ${
                filters.minRating === option.value
                  ? 'bg-blue-50 font-semibold text-blue-700'
                  : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              <span>{option.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Toggles */}
      <div className="space-y-2.5 border-t border-slate-200 pt-4">
        <label className="flex cursor-pointer items-center justify-between gap-2 text-xs font-medium text-slate-700">
          <span>Verified Sellers Only</span>
          <input
            type="checkbox"
            checked={filters.verifiedOnly}
            onChange={(e) => onChangeFilter('verifiedOnly', e.target.checked)}
            className="h-4 w-4 rounded accent-blue-600"
          />
        </label>

        <label className="flex cursor-pointer items-center justify-between gap-2 text-xs font-medium text-slate-700">
          <span>On Sale / Discounted</span>
          <input
            type="checkbox"
            checked={filters.onSaleOnly}
            onChange={(e) => onChangeFilter('onSaleOnly', e.target.checked)}
            className="h-4 w-4 rounded accent-blue-600"
          />
        </label>

        <label className="flex cursor-pointer items-center justify-between gap-2 text-xs font-medium text-slate-700">
          <span>Free Delivery</span>
          <input
            type="checkbox"
            checked={filters.freeShippingOnly}
            onChange={(e) => onChangeFilter('freeShippingOnly', e.target.checked)}
            className="h-4 w-4 rounded accent-blue-600"
          />
        </label>
      </div>
    </div>
  );
}
