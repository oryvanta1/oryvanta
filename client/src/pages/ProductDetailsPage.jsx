import { useCatalog, normalizeProduct } from '../context/CatalogContext';
import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  Check,
  ChevronRight,
  Heart,
  MapPin,
  Minus,
  PackageCheck,
  Plus,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Star,
  Store,
  Truck,
} from 'lucide-react';
import ProductGallery from '../components/product/ProductGallery';
import ProductReviews from '../components/product/ProductReviews';
import ProductCard from '../components/common/ProductCard';
import { apiRequest } from '../services/api';
import { formatPrice } from '../utils/currency';

export default function ProductDetailsPage({
  region,
  wishlistIds,
  onToggleWishlist,
  onAddToCart,
}) {
  const { products: ALL_PRODUCTS, loading: catalogLoading, error: catalogError, refresh: refreshCatalog } = useCatalog();
  const { id } = useParams();
  const navigate = useNavigate();

  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(true);
  useEffect(() => {
    let active = true;
    setDetailLoading(true);
    setDetail(null);
    apiRequest('/products/' + encodeURIComponent(id)).then(({ product }) => {
      if (active) setDetail(normalizeProduct(product));
    }).catch(() => {}).finally(() => { if (active) setDetailLoading(false); });
    return () => { active = false; };
  }, [id]);
  const product = detail;

  const [selectedVariations, setSelectedVariations] = useState({});
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('description');
  const [addedFeedback, setAddedFeedback] = useState(false);

  // Reset variation selections, quantity, and scroll position when navigating between products
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (product?.variations) {
      const defaults = {};
      product.variations.forEach((group) => {
        defaults[group.name] = group.options[0];
      });
      setSelectedVariations(defaults);
    }
    setQuantity(1);
    setActiveTab('description');
  }, [id, product]);

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    const sameCategory = ALL_PRODUCTS.filter(
      (p) => p.categorySlug === product.categorySlug && p.id !== product.id
    );
    if (sameCategory.length >= 4) return sameCategory.slice(0, 4);
    const extras = ALL_PRODUCTS.filter(
      (p) => p.id !== product.id && !sameCategory.some((sc) => sc.id === p.id)
    );
    return [...sameCategory, ...extras].slice(0, 4);
  }, [product, ALL_PRODUCTS]);

  if (detailLoading) return <main className="mx-auto max-w-7xl p-8">Loading product�</main>;

  if (!product) {
    return (
      <main className="mx-auto flex min-h-[60vh] max-w-3xl flex-col items-center justify-center px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-extrabold text-[#0B1A33]">Product not found</h1>
        <p className="mt-2 text-sm text-slate-600">
          This listing may have been moved or is no longer available.
        </p>
        <Link
          to="/categories"
          className="mt-6 rounded-xl bg-[#0B1A33] px-5 py-3 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
        >
          Browse Marketplace Catalogue
        </Link>
      </main>
    );
  }

  const isWishlisted = wishlistIds.includes(product.id);
  const discountPercent =
    product.previousPriceNGN && product.previousPriceNGN > product.priceNGN
      ? Math.round(
          ((product.previousPriceNGN - product.priceNGN) / product.previousPriceNGN) * 100
        )
      : 0;
  const savingsNGN =
    product.previousPriceNGN && product.previousPriceNGN > product.priceNGN
      ? product.previousPriceNGN - product.priceNGN
      : 0;

  const isNigeria = region.code === 'NG';
  const deliveryWindow = isNigeria
    ? '1–3 business days (Express Lagos/Abuja within 24–48 hrs)'
    : `5–8 business days via tracked DHL / FedEx to ${region.country}`;
  const shippingFeeLabel = product.freeShipping
    ? isNigeria
      ? 'Free Express Delivery'
      : `Reduced international courier rate (${formatPrice(18500, region)})`
    : formatPrice(isNigeria ? 3500 : 28000, region);

  const handleAdd = () => {
    onAddToCart(product, quantity, selectedVariations);
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1600);
  };

  const handleBuyNow = () => {
    onAddToCart(product, quantity, selectedVariations);
    navigate('/cart');
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
        <Link to="/" className="hover:text-blue-700">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link to="/categories" className="hover:text-blue-700">
          Categories
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link to={`/category/${product.categorySlug}`} className="hover:text-blue-700">
          {product.category}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="truncate font-semibold text-slate-800">{product.name}</span>
      </nav>

      {/* Main Product Hero Grid */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: Multi-Image Gallery */}
        <div className="lg:col-span-6">
          <ProductGallery images={product.images} productName={product.name} />
        </div>

        {/* Right: Info, Variations, Actions, Delivery & Seller */}
        <div className="space-y-6 lg:col-span-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded-lg bg-blue-50 px-2.5 py-1 font-semibold text-blue-700">
                {product.brand}
              </span>
              <span className="font-mono text-slate-400">SKU: {product.sku}</span>
              {product.stock <= 10 ? (
                <span className="rounded-lg bg-amber-50 px-2.5 py-1 font-semibold text-amber-700">
                  Only {product.stock} left in stock
                </span>
              ) : (
                <span className="rounded-lg bg-emerald-50 px-2.5 py-1 font-semibold text-emerald-700">
                  In Stock ({product.stock} available)
                </span>
              )}
            </div>

            <h1 className="mt-3 font-display text-2xl font-extrabold leading-tight text-[#0B1A33] sm:text-3xl">
              {product.name}
            </h1>

            <div className="mt-3 flex flex-wrap items-center gap-4 text-xs">
              <a
                href="#reviews-section"
                onClick={() => setActiveTab('reviews')}
                className="flex items-center gap-1.5 hover:underline"
              >
                <div className="flex items-center gap-0.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`h-4 w-4 ${
                        star <= Math.round(product.rating)
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-slate-300'
                      }`}
                    />
                  ))}
                </div>
                <span className="font-bold text-slate-900">{product.rating}</span>
                <span className="text-slate-500">({product.reviewsCount} reviews)</span>
              </a>
              <span className="h-3 w-px bg-slate-300" />
              <span className="font-medium text-slate-600">{product.soldCount}+ sold</span>
            </div>
          </div>

          {/* Price Block */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="flex flex-wrap items-baseline gap-3">
              <span className="font-display text-3xl font-extrabold text-[#0B1A33]">
                {formatPrice(product.priceNGN, region)}
              </span>
              {product.previousPriceNGN && product.previousPriceNGN > product.priceNGN && (
                <span className="text-base text-slate-400 line-through">
                  {formatPrice(product.previousPriceNGN, region)}
                </span>
              )}
              {discountPercent > 0 && (
                <span className="rounded-lg bg-[#1D4ED8] px-2.5 py-1 text-xs font-bold text-white">
                  -{discountPercent}% OFF
                </span>
              )}
            </div>
            {savingsNGN > 0 && (
              <p className="mt-1 text-xs font-medium text-emerald-700">
                You save {formatPrice(savingsNGN, region)} on this listing
              </p>
            )}
          </div>

          {/* Product Variations */}
          <div className="space-y-4">
            {product.variations.map((group) => (
              <div key={group.name}>
                <div className="mb-2 flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700">
                    {group.name}:{' '}
                    <span className="font-bold text-[#0B1A33]">
                      {selectedVariations[group.name]}
                    </span>
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {group.options.map((option) => {
                    const active = selectedVariations[group.name] === option;
                    return (
                      <button
                        key={option}
                        type="button"
                        onClick={() =>
                          setSelectedVariations((prev) => ({ ...prev, [group.name]: option }))
                        }
                        className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all ${
                          active
                            ? 'border-[#1D4ED8] bg-blue-50 text-[#1D4ED8] ring-2 ring-blue-600/15'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                        }`}
                      >
                        {option}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Quantity + CTA Row */}
          <div className="space-y-3 pt-1">
            <div className="flex flex-wrap items-center gap-3">
              {/* Quantity Stepper */}
              <div className="inline-flex items-center rounded-xl border border-slate-300 bg-white">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="p-3 text-slate-600 hover:text-[#0B1A33]"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-10 text-center text-sm font-bold text-[#0B1A33]">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                  aria-label="Increase quantity"
                  className="p-3 text-slate-600 hover:text-[#0B1A33]"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              {/* Add to Cart */}
              <button
                type="button"
                onClick={handleAdd}
                className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm font-bold text-white shadow-sm transition-all ${
                  addedFeedback ? 'bg-emerald-600' : 'bg-[#0B1A33] hover:bg-[#1D4ED8]'
                }`}
              >
                {addedFeedback ? (
                  <>
                    <Check className="h-4 w-4" />
                    Added ({quantity}) to Cart
                  </>
                ) : (
                  <>
                    <ShoppingCart className="h-4 w-4" />
                    Add to Cart
                  </>
                )}
              </button>

              {/* Wishlist */}
              <button
                type="button"
                onClick={() => onToggleWishlist(product.id)}
                aria-label={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
                className={`flex h-12 w-12 items-center justify-center rounded-xl border transition-all ${
                  isWishlisted
                    ? 'border-rose-200 bg-rose-50 text-rose-600'
                    : 'border-slate-300 bg-white text-slate-600 hover:border-rose-300 hover:text-rose-500'
                }`}
              >
                <Heart className={`h-5 w-5 ${isWishlisted ? 'fill-current' : ''}`} />
              </button>
            </div>

            {/* Buy Now */}
            <button
              type="button"
              onClick={handleBuyNow}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] px-6 py-3.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#0B1A33]"
            >
              <ShoppingBag className="h-4 w-4" />
              Buy Now — {formatPrice(product.priceNGN * quantity, region)}
            </button>
          </div>

          {/* Delivery Information Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
            <div className="flex items-start gap-3">
              <Truck className="mt-0.5 h-5 w-5 shrink-0 text-blue-600" />
              <div className="text-xs">
                <p className="font-bold text-[#0B1A33]">
                  Delivery to {region.flag} {region.country}
                </p>
                <p className="mt-0.5 text-slate-600">{deliveryWindow}</p>
                <p className="mt-1 font-semibold text-emerald-700">
                  Shipping: {shippingFeeLabel}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 border-t border-slate-100 pt-3">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-blue-600" />
              <div className="text-xs">
                <p className="font-bold text-[#0B1A33]">ORYVANTA Buyer Protection</p>
                <p className="mt-0.5 text-slate-600">
                  Payments verified by Paystack &amp; Flutterwave. Eligible for 7-day return &amp;
                  refund support.
                </p>
              </div>
            </div>
          </div>

          {/* Seller Information Card */}
          <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50/60 p-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3.5">
              <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl font-display text-sm font-extrabold ${product.sellerProfile.color}`}
              >
                {product.sellerProfile.initials}
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-display text-sm font-bold text-[#0B1A33]">
                    {product.sellerProfile.name}
                  </span>
                  {product.sellerVerified && (
                    <BadgeCheck className="h-4 w-4 text-blue-600" />
                  )}
                </div>
                <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3 w-3" />
                    {product.sellerProfile.location}
                  </span>
                  <span>•</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-slate-700">
                    <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                    {product.sellerProfile.rating}
                  </span>
                </div>
              </div>
            </div>

            <Link
              to={`/seller/store/${product.sellerProfile.id}`}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-[#0B1A33] transition-colors hover:border-blue-400 hover:text-blue-700"
            >
              <Store className="h-3.5 w-3.5" />
              Visit Store
            </Link>
          </div>
        </div>
      </div>

      {/* Tabbed Description, Specs & Customer Reviews */}
      <section id="reviews-section" className="mt-14 border-t border-slate-200 pt-10">
        <div className="mb-6 flex flex-wrap gap-2 border-b border-slate-200 pb-3">
          {[
            { id: 'description', label: 'Product Description' },
            { id: 'specs', label: 'Specifications' },
            { id: 'reviews', label: `Customer Reviews (${product.reviewsCount})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-xl px-4 py-2 text-xs font-bold transition-colors sm:text-sm ${
                activeTab === tab.id
                  ? 'bg-[#0B1A33] text-white'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-[#0B1A33]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'description' && (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <h2 className="font-display text-xl font-bold text-[#0B1A33]">
                About {product.name}
              </h2>
              <p className="text-sm leading-relaxed text-slate-600">{product.description}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 lg:col-span-5">
              <h3 className="mb-3 flex items-center gap-2 font-display text-sm font-bold text-[#0B1A33]">
                <PackageCheck className="h-4 w-4 text-blue-600" />
                Key Highlights
              </h3>
              <ul className="space-y-2.5 text-xs text-slate-700">
                {product.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {activeTab === 'specs' && (
          <div className="overflow-hidden rounded-2xl border border-slate-200">
            <dl className="divide-y divide-slate-200">
              {product.specs.map((row) => (
                <div
                  key={row.label}
                  className="grid grid-cols-1 gap-1 px-5 py-3.5 text-sm sm:grid-cols-3"
                >
                  <dt className="font-semibold text-slate-500">{row.label}</dt>
                  <dd className="font-medium text-[#0B1A33] sm:col-span-2">{row.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}

        {activeTab === 'reviews' && (
          <ProductReviews
            productRating={product.rating}
            totalReviews={product.reviewsCount}
            initialReviews={product.reviews}
          />
        )}
      </section>

      {/* Related Products */}
      <section className="mt-14 border-t border-slate-200 pt-10">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-blue-700">
              More in {product.category}
            </span>
            <h2 className="mt-1 font-display text-2xl font-extrabold text-[#0B1A33]">
              Related Products
            </h2>
          </div>
          <Link
            to={`/category/${product.categorySlug}`}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:underline"
          >
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {relatedProducts.map((item) => (
            <ProductCard
              key={item.id}
              product={item}
              region={region}
              isWishlisted={wishlistIds.includes(item.id)}
              onToggleWishlist={onToggleWishlist}
              onAddToCart={onAddToCart}
            />
          ))}
        </div>
      </section>
    </main>
  );
}
