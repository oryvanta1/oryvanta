import { useCatalog } from '../../context/CatalogContext';
import React, { useMemo, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Bell,
  ChevronDown,
  Globe,
  Heart,
  LogOut,
  MapPin,
  Menu,
  Package,
  PackageCheck,
  Search,
  Shield,
  ShoppingCart,
  Store,
  Tag,
  User,
  X,
  Zap,
} from 'lucide-react';
import BrandLogo from '../common/BrandLogo';
import CategoryIcon from '../common/CategoryIcon';
import { useAuth } from '../../context/AuthContext';
import {
  CATEGORIES,
  SEARCH_SUGGESTIONS,
} from '../../data/mockMarketplaceData';
import { SUPPORTED_REGIONS, formatPrice } from '../../utils/currency';

export default function Navbar({
  region,
  onRegionChange,
  cartCount,
  wishlistCount,
  searchQuery,
  onSearchChange,
}) {
  const { products: ALL_PRODUCTS } = useCatalog();
  const { user, isAuthenticated, logout } = useAuth();
  const [searchFocused, setSearchFocused] = useState(false);
  const [regionMenuOpen, setRegionMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [accountManagementOpen, setAccountManagementOpen] = useState(false);
  const [megaMenuOpen, setMegaMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const searchMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) {
      return {
        keywords: ALL_PRODUCTS.slice(0, 5).map(p => p.name),
        categories: [],
        products: [],
      };
    }

    const matchingCategories = CATEGORIES.filter(
      (cat) =>
        cat.name.toLowerCase().includes(q) ||
        cat.subcategories.some((sub) => sub.toLowerCase().includes(q))
    ).slice(0, 3);

    const matchingProducts = ALL_PRODUCTS.filter(
      (product) =>
        product.name.toLowerCase().includes(q) ||
        product.category.toLowerCase().includes(q) ||
        product.brand.toLowerCase().includes(q) ||
        product.seller.toLowerCase().includes(q)
    ).slice(0, 4);

    const matchingKeywords = ALL_PRODUCTS.map(p => p.name).filter((item) =>
      item.toLowerCase().includes(q)
    ).slice(0, 3);

    return {
      keywords: matchingKeywords,
      categories: matchingCategories,
      products: matchingProducts,
    };
  }, [searchQuery, ALL_PRODUCTS]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setSearchFocused(false);
    const trimmed = searchQuery.trim();
    navigate(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : '/search');
  };

  const handleSelectKeyword = (keyword) => {
    onSearchChange(keyword);
    setSearchFocused(false);
    navigate(`/search?q=${encodeURIComponent(keyword)}`);
  };

  const firstName = user?.fullName?.split(' ')[0] || 'Account';

  return (
    <header className="sticky top-0 z-40 w-full bg-white shadow-sm">
      {/* Top Utility Bar */}
      <div className="bg-[#060F1E] text-xs text-slate-200">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-2 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <span className="font-medium text-blue-300">Shop More. Live Better.</span>
            <span className="hidden h-3 w-px bg-slate-700 md:inline-block" />
            <span className="hidden text-slate-300 md:inline">
              Verified Sellers • Buyer Protection • Nigeria &amp; Global Delivery
            </span>
          </div>

          <div className="flex items-center gap-4">
            <Link
              to="/seller/register"
              className="hidden items-center gap-1.5 font-medium text-slate-200 transition-colors hover:text-blue-400 sm:inline-flex"
            >
              <Store className="h-3.5 w-3.5 text-blue-400" />
              Sell on ORYVANTA
            </Link>
            <Link
              to="/orders/track"
              className="hidden items-center gap-1.5 font-medium text-slate-200 transition-colors hover:text-blue-400 sm:inline-flex"
            >
              <PackageCheck className="h-3.5 w-3.5 text-blue-400" />
              Track Order
            </Link>

            {/* Country & Currency Selector */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setRegionMenuOpen((prev) => !prev)}
                className="inline-flex items-center gap-1.5 rounded-md bg-[#11264A] px-2.5 py-1 text-xs font-medium text-white transition-colors hover:bg-[#193668]"
                aria-label="Select country and currency"
              >
                <Globe className="h-3.5 w-3.5 text-blue-300" />
                <span>{region.flag}</span>
                <span>
                  {region.code} / {region.currency}
                </span>
                <ChevronDown className="h-3 w-3 text-slate-300" />
              </button>

              {regionMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setRegionMenuOpen(false)}
                    aria-hidden="true"
                  />
                  <div className="absolute right-0 z-20 mt-1.5 w-56 rounded-xl border border-slate-200 bg-white p-1.5 text-slate-800 shadow-xl">
                    <div className="px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      Country &amp; Currency
                    </div>
                    {SUPPORTED_REGIONS.map((item) => (
                      <button
                        key={item.code}
                        type="button"
                        onClick={() => {
                          onRegionChange(item);
                          setRegionMenuOpen(false);
                        }}
                        className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs transition-colors ${
                          item.code === region.code
                            ? 'bg-blue-50 font-semibold text-blue-700'
                            : 'hover:bg-slate-50'
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <span>{item.flag}</span>
                          <span>{item.country}</span>
                        </span>
                        <span className="font-mono text-[11px] text-slate-500">
                          {item.currency} ({item.symbol})
                        </span>
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <div className="border-b border-slate-200/80 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:gap-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 lg:hidden"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <BrandLogo showTagline />
          </div>

          {/* Desktop Smart Search Bar */}
          <div className="relative hidden flex-1 max-w-2xl md:block">
            <form onSubmit={handleSearchSubmit} className="relative flex items-center">
              <Search className="pointer-events-none absolute left-4 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onFocus={() => setSearchFocused(true)}
                onChange={(e) => {
                  onSearchChange(e.target.value);
                  setSearchFocused(true);
                }}
                placeholder="Search smartphones, fashion, home appliances, verified sellers..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-11 pr-28 text-sm text-slate-900 placeholder-slate-400 transition-all focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-600/10"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  className="absolute right-24 rounded-full p-1 text-slate-400 hover:bg-slate-200/60 hover:text-slate-600"
                  aria-label="Clear search"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
              <button
                type="submit"
                className="absolute right-1.5 rounded-lg bg-[#1D4ED8] px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#0B1A33]"
              >
                Search
              </button>
            </form>

            {searchFocused && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setSearchFocused(false)}
                  aria-hidden="true"
                />
                <div className="absolute left-0 right-0 top-full z-20 mt-2 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
                  {searchMatches.categories.length > 0 && (
                    <div className="border-b border-slate-100 p-2">
                      <div className="px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        Categories
                      </div>
                      {searchMatches.categories.map((cat) => (
                        <Link
                          key={cat.id}
                          to={`/category/${cat.slug}`}
                          onClick={() => setSearchFocused(false)}
                          className="flex items-center justify-between rounded-xl px-2.5 py-2 text-sm text-slate-700 hover:bg-blue-50 hover:text-blue-700"
                        >
                          <span className="flex items-center gap-2.5 font-medium">
                            <Tag className="h-3.5 w-3.5 text-blue-600" />
                            {cat.name}
                          </span>
                          <span className="text-xs text-slate-400">Browse department</span>
                        </Link>
                      ))}
                    </div>
                  )}

                  {searchMatches.products.length > 0 && (
                    <div className="border-b border-slate-100 p-2">
                      <div className="px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        Products
                      </div>
                      {searchMatches.products.map((product) => (
                        <Link
                          key={product.id}
                          to={`/product/${product.id}`}
                          onClick={() => setSearchFocused(false)}
                          className="flex items-center justify-between gap-3 rounded-xl px-2.5 py-2 transition-colors hover:bg-blue-50/70"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <img
                              src={product.image}
                              alt={product.name}
                              className="h-10 w-10 shrink-0 rounded-lg bg-slate-100 object-cover"
                            />
                            <div className="min-w-0">
                              <p className="truncate text-sm font-medium text-slate-900">
                                {product.name}
                              </p>
                              <p className="truncate text-xs text-slate-500">
                                {product.category} • {product.seller}
                              </p>
                            </div>
                          </div>
                          <span className="shrink-0 font-display text-sm font-bold text-[#0B1A33]">
                            {formatPrice(product.priceNGN, region)}
                          </span>
                        </Link>
                      ))}
                    </div>
                  )}

                  <div className="p-2">
                    <div className="px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      {searchQuery.trim() ? 'Suggested Searches' : 'Trending on ORYVANTA'}
                    </div>
                    {searchMatches.keywords.length > 0 ? (
                      searchMatches.keywords.map((item) => (
                        <button
                          key={item}
                          type="button"
                          onClick={() => handleSelectKeyword(item)}
                          className="flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left text-sm text-slate-700 transition-colors hover:bg-slate-50 hover:text-blue-700"
                        >
                          <Search className="h-3.5 w-3.5 text-slate-400" />
                          <span>{item}</span>
                        </button>
                      ))
                    ) : searchMatches.products.length === 0 &&
                      searchMatches.categories.length === 0 ? (
                      <button
                        type="button"
                        onClick={handleSearchSubmit}
                        className="flex w-full items-center justify-between rounded-xl px-2.5 py-2.5 text-left text-sm font-medium text-blue-700 hover:bg-blue-50"
                      >
                        <span>Search all products for &ldquo;{searchQuery}&rdquo;</span>
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    ) : null}
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Right Action Icons */}
          <div className="flex items-center gap-1.5 sm:gap-2.5">
            {isAuthenticated ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setAccountMenuOpen((prev) => !prev)}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-100"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#0B1A33] text-xs font-bold text-white">
                    {firstName[0]?.toUpperCase()}
                  </span>
                  <div className="hidden text-left leading-tight xl:block">
                    <span className="block text-[10px] text-slate-500">Welcome,</span>
                    <span className="block text-xs font-bold text-[#0B1A33]">{firstName}</span>
                  </div>
                  <ChevronDown className="h-3.5 w-3.5 text-slate-500" />
                </button>

                {accountMenuOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-10"
                      onClick={() => setAccountMenuOpen(false)}
                      aria-hidden="true"
                    />
                    <div className="absolute right-0 z-20 mt-2 w-56 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl">
                      <div className="border-b border-slate-100 px-3 py-2">
                        <p className="truncate text-xs font-bold text-[#0B1A33]">{user.fullName}</p>
                        <p className="truncate text-[11px] text-slate-500">{user.email}</p>
                      </div>
                      <div className="mt-1 space-y-0.5 text-xs">
                        <button
                          type="button"
                          aria-expanded={accountManagementOpen}
                          onClick={() => setAccountManagementOpen((open) => !open)}
                          className="flex w-full items-center justify-between rounded-xl px-3 py-2 font-bold text-[#0B1A33] hover:bg-slate-50"
                        >
                          <span className="flex items-center gap-2.5"><User className="h-3.5 w-3.5" /> Account Management</span>
                          <ChevronDown className={`h-3.5 w-3.5 transition-transform ${accountManagementOpen ? 'rotate-180' : ''}`} />
                        </button>
                        {accountManagementOpen && <div className="ml-3 border-l border-slate-200 pl-2">
                        <Link
                          to="/account"
                          onClick={() => setAccountMenuOpen(false)}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2 font-medium text-slate-700 hover:bg-blue-50 hover:text-blue-700"
                        >
                          <User className="h-3.5 w-3.5" /> Profile Settings
                        </Link>
                        <Link
                          to="/account/orders"
                          onClick={() => setAccountMenuOpen(false)}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2 font-medium text-slate-700 hover:bg-blue-50 hover:text-blue-700"
                        >
                          <Package className="h-3.5 w-3.5" /> Order History
                        </Link>
                        <Link
                          to="/account/addresses"
                          onClick={() => setAccountMenuOpen(false)}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2 font-medium text-slate-700 hover:bg-blue-50 hover:text-blue-700"
                        >
                          <MapPin className="h-3.5 w-3.5" /> Delivery Addresses
                        </Link>
                        <Link
                          to="/account/notifications"
                          onClick={() => setAccountMenuOpen(false)}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2 font-medium text-slate-700 hover:bg-blue-50 hover:text-blue-700"
                        >
                          <Bell className="h-3.5 w-3.5" /> Notifications
                        </Link>
                        <Link to="/account/security" onClick={() => setAccountMenuOpen(false)}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2 font-medium text-slate-700 hover:bg-blue-50 hover:text-blue-700">
                          <Shield className="h-3.5 w-3.5" /> Security Settings
                        </Link>
                        </div>}
                      </div>
                      <div className="mt-1 border-t border-slate-100 pt-1">
                        <button
                          type="button"
                          onClick={() => {
                            setAccountMenuOpen(false);
                            logout();
                            navigate('/');
                          }}
                          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                        >
                          <LogOut className="h-3.5 w-3.5" /> Sign Out
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <Link
                to="/account/login"
                className="inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100"
              >
                <User className="h-5 w-5 text-[#0B1A33]" />
                <div className="hidden text-left leading-tight xl:block">
                  <span className="block text-[11px] text-slate-500">Sign in</span>
                  <span className="block text-xs font-semibold text-slate-900">Account</span>
                </div>
              </Link>
            )}

            <Link
              to="/wishlist"
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl text-slate-700 transition-colors hover:bg-slate-100"
              aria-label="Wishlist"
            >
              <Heart className="h-5 w-5 text-[#0B1A33]" />
              {wishlistCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white">
                  {wishlistCount}
                </span>
              )}
            </Link>

            <Link
              to="/cart"
              className="relative inline-flex items-center gap-2 rounded-xl bg-[#0B1A33] px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#1D4ED8]"
            >
              <ShoppingCart className="h-4 w-4" />
              <span className="hidden sm:inline">Cart</span>
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-blue-500 px-1.5 text-[11px] font-bold text-white">
                {cartCount}
              </span>
            </Link>
          </div>
        </div>

        {/* Mobile Search Bar */}
        <div className="border-t border-slate-100 px-4 py-2.5 md:hidden">
          <form onSubmit={handleSearchSubmit} className="relative flex items-center">
            <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search products, brands, and sellers..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-10 pr-20 text-sm text-slate-900 placeholder-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              className="absolute right-1.5 rounded-lg bg-[#1D4ED8] px-3 py-1 text-xs font-semibold text-white"
            >
              Go
            </button>
          </form>
        </div>
      </div>

      {/* Desktop Sub-Nav with Mega-Menu Dropdown */}
      <nav
        aria-label="Primary categories"
        className="relative hidden border-b border-slate-200/80 bg-slate-50/80 lg:block"
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-2 sm:px-6 lg:px-8">
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
            <div
              className="relative"
              onMouseEnter={() => setMegaMenuOpen(true)}
              onMouseLeave={() => setMegaMenuOpen(false)}
            >
              <button
                type="button"
                onClick={() => setMegaMenuOpen((prev) => !prev)}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#0B1A33] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#1D4ED8]"
              >
                <Menu className="h-3.5 w-3.5" />
                All Categories
                <ChevronDown className="h-3.5 w-3.5 text-blue-200" />
              </button>

              {megaMenuOpen && (
                <div className="absolute left-0 top-full z-40 pt-2">
                  <div className="w-[720px] rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl">
                    <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-2.5">
                      <span className="font-display text-sm font-bold text-[#0B1A33]">
                        All 15 ORYVANTA Departments
                      </span>
                      <Link
                        to="/categories"
                        onClick={() => setMegaMenuOpen(false)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline"
                      >
                        Open full directory <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {CATEGORIES.map((category) => (
                        <Link
                          key={category.id}
                          to={`/category/${category.slug}`}
                          onClick={() => setMegaMenuOpen(false)}
                          className="group flex items-center gap-2.5 rounded-xl p-2 transition-colors hover:bg-blue-50/70"
                        >
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-700 group-hover:bg-[#1D4ED8] group-hover:text-white">
                            <CategoryIcon name={category.icon} className="h-4 w-4" />
                          </div>
                          <div className="min-w-0">
                            <div className="truncate text-xs font-semibold text-slate-900 group-hover:text-blue-700">
                              {category.name}
                            </div>
                            <div className="truncate text-[10px] text-slate-500">
                              {category.subcategories.slice(0, 2).join(', ')}
                            </div>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <Link
              to="/search?filter=flash"
              className="inline-flex shrink-0 items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold text-blue-700 transition-colors hover:bg-blue-50"
            >
              <Zap className="h-3.5 w-3.5 fill-blue-600 text-blue-600" />
              Flash Sales
            </Link>

            {CATEGORIES.slice(0, 8).map((category) => (
              <NavLink
                key={category.id}
                to={`/category/${category.slug}`}
                className={({ isActive }) =>
                  `shrink-0 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                    isActive
                      ? 'bg-blue-50 font-semibold text-blue-700'
                      : 'text-slate-700 hover:bg-white hover:text-blue-700'
                  }`
                }
              >
                {category.name}
              </NavLink>
            ))}
          </div>

          <Link
            to="/seller/dashboard"
            className="shrink-0 text-xs font-semibold text-blue-700 hover:underline"
          >
            Seller Portal &rarr;
          </Link>
        </div>
      </nav>

      {/* Mobile Slide-Over Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 flex h-full w-80 max-w-[85vw] flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <BrandLogo showTagline />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                aria-label="Close menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-4">
              <div className="mb-4 grid grid-cols-2 gap-2">
                <Link
                  to={isAuthenticated ? '/account' : '/account/login'}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center gap-1.5 rounded-xl bg-[#0B1A33] px-3 py-2.5 text-xs font-semibold text-white"
                >
                  <User className="h-4 w-4" />
                  {isAuthenticated ? firstName : 'Sign In'}
                </Link>
                <Link
                  to="/seller/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3 py-2.5 text-xs font-semibold text-blue-700"
                >
                  <Store className="h-4 w-4" />
                  Become a Seller
                </Link>
              </div>

              <div className="mb-2 flex items-center justify-between px-1">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Shop Categories
                </span>
                <Link
                  to="/categories"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-[11px] font-semibold text-blue-700"
                >
                  View all
                </Link>
              </div>
              <div className="space-y-1">
                {CATEGORIES.map((category) => (
                  <Link
                    key={category.id}
                    to={`/category/${category.slug}`}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-blue-700"
                  >
                    <CategoryIcon name={category.icon} className="h-4 w-4 text-blue-600" />
                    <span className="truncate">{category.name}</span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
