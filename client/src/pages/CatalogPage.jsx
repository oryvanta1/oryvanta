import { useCatalog } from '../context/CatalogContext';
import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  ChevronRight,
  LayoutGrid,
  List,
  SearchX,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import ProductCard from '../components/common/ProductCard';
import ProductFilters, { PRICE_RANGES } from '../components/catalog/ProductFilters';
import { CATEGORIES } from '../data/mockMarketplaceData';

const DEFAULT_FILTERS = {
  category: 'all',
  priceRange: 'all',
  minRating: 0,
  verifiedOnly: false,
  onSaleOnly: false,
  freeShippingOnly: false,
};

export default function CatalogPage({
  region,
  wishlistIds,
  onToggleWishlist,
  onAddToCart,
  onSearchChange,
}) {
  const { products: ALL_PRODUCTS, loading: catalogLoading, error: catalogError, refresh: refreshCatalog } = useCatalog();
  const { slug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const queryParam = searchParams.get('q') || '';
  const filterParam = searchParams.get('filter') || '';
  const sortParam = searchParams.get('sort') || 'featured';

  const [filters, setFilters] = useState({
    ...DEFAULT_FILTERS,
    category: slug || 'all',
  });
  const [sortBy, setSortBy] = useState(sortParam);
  const [layout, setLayout] = useState('grid');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Sync URL category or sort changes into local filter state
  useEffect(() => {
    setFilters((prev) => ({
      ...prev,
      category: slug || 'all',
    }));
  }, [slug]);

  useEffect(() => {
    if (sortParam) setSortBy(sortParam);
  }, [sortParam]);

  useEffect(() => {
    if (onSearchChange) onSearchChange(queryParam);
  }, [queryParam, onSearchChange]);

  const activeCategory = useMemo(
    () => CATEGORIES.find((c) => c.slug === (slug || filters.category)),
    [slug, filters.category]
  );

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleResetFilters = () => {
    setFilters({
      ...DEFAULT_FILTERS,
      category: slug || 'all',
    });
    if (queryParam) {
      const next = new URLSearchParams(searchParams);
      next.delete('q');
      next.delete('filter');
      setSearchParams(next);
    }
  };

  const filteredProducts = useMemo(() => {
    const q = queryParam.trim().toLowerCase();
    const bracket = PRICE_RANGES.find((b) => b.id === filters.priceRange) || PRICE_RANGES[0];

    const list = ALL_PRODUCTS.filter((product) => {
      if (filters.category !== 'all' && product.categorySlug !== filters.category) {
        return false;
      }
      if (filterParam === 'flash' && !product.sections.includes('flash')) {
        return false;
      }
      if (q) {
        const haystack = `${product.name} ${product.brand} ${product.category} ${product.seller}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      if (product.priceNGN < bracket.min || product.priceNGN > bracket.max) {
        return false;
      }
      if (filters.minRating > 0 && product.rating < filters.minRating) {
        return false;
      }
      if (filters.verifiedOnly && !product.sellerVerified) {
        return false;
      }
      if (
        filters.onSaleOnly &&
        !(product.previousPriceNGN && product.previousPriceNGN > product.priceNGN)
      ) {
        return false;
      }
      if (filters.freeShippingOnly && !product.freeShipping) {
        return false;
      }
      return true;
    });

    const sorted = [...list];
    switch (sortBy) {
      case 'best-selling':
        sorted.sort((a, b) => (b.soldCount || 0) - (a.soldCount || 0));
        break;
      case 'price-asc':
        sorted.sort((a, b) => a.priceNGN - b.priceNGN);
        break;
      case 'price-desc':
        sorted.sort((a, b) => b.priceNGN - a.priceNGN);
        break;
      case 'rating':
        sorted.sort((a, b) => b.rating - a.rating);
        break;
      case 'newest':
        sorted.sort((a, b) =>
          (b.sections.includes('new') ? 1 : 0) - (a.sections.includes('new') ? 1 : 0)
        );
        break;
      case 'recommended':
        sorted.sort(
          (a, b) =>
            (b.sections.includes('recommended') ? 1 : 0) -
            (a.sections.includes('recommended') ? 1 : 0)
        );
        break;
      default:
        break;
    }

    return sorted;
  }, [ALL_PRODUCTS, filters, filterParam, queryParam, sortBy]);

  const pageTitle = slug
    ? activeCategory?.name || 'Category Catalogue'
    : filterParam === 'flash'
      ? 'Flash Sale Deals'
      : queryParam
        ? `Search results for "${queryParam}"`
        : 'All Marketplace Products';

  return (
    <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      {catalogLoading && <p className="p-4">Loading catalogue…</p>}
      {catalogError && <p className="p-4">{catalogError} <button onClick={refreshCatalog} className="underline">Retry</button></p>}
      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-1.5 text-xs text-slate-500">
        <Link to="/" className="hover:text-blue-700">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link to="/categories" className="hover:text-blue-700">
          Categories
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-semibold text-slate-800">{pageTitle}</span>
      </nav>

      {/* Header Summary */}
      <div className="mb-6 flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-5 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[#0B1A33] sm:text-3xl">
            {pageTitle}
          </h1>
          <p className="mt-1 text-xs text-slate-600 sm:text-sm">
            {activeCategory
              ? activeCategory.description
              : `Showing ${filteredProducts.length} verified marketplace product(s)`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Mobile Filter Button */}
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4 text-blue-600" />
            Filters
          </button>

          {/* Sort Select */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort products"
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 focus:border-blue-600 focus:outline-none"
          >
            <option value="featured">Sort: Featured</option>
            <option value="recommended">Sort: Recommended</option>
            <option value="best-selling">Sort: Best Selling</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating">Customer Rating</option>
            <option value="newest">Newest Arrivals</option>
          </select>

          {/* Grid / List Toggle */}
          <div className="hidden items-center rounded-xl border border-slate-300 bg-white p-0.5 sm:flex">
            <button
              type="button"
              onClick={() => setLayout('grid')}
              aria-label="Grid view"
              className={`rounded-lg p-1.5 transition-colors ${
                layout === 'grid' ? 'bg-[#0B1A33] text-white' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setLayout('list')}
              aria-label="List view"
              className={`rounded-lg p-1.5 transition-colors ${
                layout === 'list' ? 'bg-[#0B1A33] text-white' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Layout */}
      <div className="grid grid-cols-1 gap-7 lg:grid-cols-12">
        {/* Desktop Sidebar Filters */}
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-36 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <ProductFilters
              filters={filters}
              onChangeFilter={handleFilterChange}
              onResetFilters={handleResetFilters}
              region={region}
              hideCategoryList={Boolean(slug)}
            />
          </div>
        </aside>

        {/* Results Grid / List */}
        <div className="lg:col-span-9">
          {/* Active Filter Chips */}
          {(queryParam ||
            filterParam ||
            filters.priceRange !== 'all' ||
            filters.minRating > 0 ||
            filters.verifiedOnly ||
            filters.onSaleOnly ||
            filters.freeShippingOnly) && (
            <div className="mb-4 flex flex-wrap items-center gap-2">
              {queryParam && (
                <button
                  type="button"
                  onClick={() => {
                    const next = new URLSearchParams(searchParams);
                    next.delete('q');
                    setSearchParams(next);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700"
                >
                  Search: &ldquo;{queryParam}&rdquo;
                  <X className="h-3 w-3" />
                </button>
              )}
              {filters.freeShippingOnly && (
                <button
                  type="button"
                  onClick={() => handleFilterChange('freeShippingOnly', false)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700"
                >
                  Free delivery
                  <X className="h-3 w-3" />
                </button>
              )}
              {filters.onSaleOnly && (
                <button
                  type="button"
                  onClick={() => handleFilterChange('onSaleOnly', false)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700"
                >
                  On Sale
                  <X className="h-3 w-3" />
                </button>
              )}
              <button
                type="button"
                onClick={handleResetFilters}
                className="text-xs font-semibold text-blue-700 hover:underline"
              >
                Clear all
              </button>
            </div>
          )}

          {filteredProducts.length > 0 ? (
            <div
              className={
                layout === 'list'
                  ? 'space-y-4'
                  : 'grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3'
              }
            >
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  region={region}
                  layout={layout}
                  isWishlisted={wishlistIds.includes(product.id)}
                  onToggleWishlist={onToggleWishlist}
                  onAddToCart={onAddToCart}
                  showStockProgress={product.sections.includes('flash')}
                />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-slate-50 px-6 py-16 text-center">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
                <SearchX className="h-7 w-7" />
              </div>
              <h2 className="font-display text-xl font-bold text-[#0B1A33]">
                No matching products found
              </h2>
              <p className="mt-2 max-w-md text-sm text-slate-600">
                Try clearing one of your filters or search with broader keywords across our 15
                departments.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="rounded-xl bg-[#0B1A33] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
                >
                  Reset Filters
                </button>
                <Link
                  to="/categories"
                  className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                >
                  Browse All Categories
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Slide-Over Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative z-10 ml-auto flex h-full w-80 max-w-[85vw] flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <span className="font-display text-base font-bold text-[#0B1A33]">Filter Products</span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5">
              <ProductFilters
                filters={filters}
                onChangeFilter={handleFilterChange}
                onResetFilters={handleResetFilters}
                region={region}
                hideCategoryList={Boolean(slug)}
              />
            </div>
            <div className="border-t border-slate-200 p-4">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="w-full rounded-xl bg-[#0B1A33] py-3 text-xs font-semibold text-white"
              >
                Show {filteredProducts.length} Results
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
