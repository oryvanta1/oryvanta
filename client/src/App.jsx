import React, { useCallback, useEffect, useState } from 'react';
import { Route, Routes } from 'react-router-dom';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import Toast from './components/common/Toast';
import ProtectedRoute from './components/auth/ProtectedRoute';
import HomePage from './pages/HomePage';
import CategoriesPage from './pages/CategoriesPage';
import CatalogPage from './pages/CatalogPage';
import ProductDetailsPage from './pages/ProductDetailsPage';
import StorefrontPage from './pages/StorefrontPage';
import WishlistPage from './pages/WishlistPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import OrderConfirmationPage from './pages/OrderConfirmationPage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import VerifyEmailPage from './pages/auth/VerifyEmailPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';
import ResetPasswordPage from './pages/auth/ResetPasswordPage';
import AccountDashboardPage from './pages/account/AccountDashboardPage';
import PlaceholderPage from './pages/PlaceholderPage';
import { SUPPORTED_REGIONS } from './utils/currency';

const CART_STORAGE_KEY = 'oryvanta_cart_v1';
const WISHLIST_STORAGE_KEY = 'oryvanta_wishlist_v1';
const LAST_ORDER_STORAGE_KEY = 'oryvanta_last_order_v1';

function loadStoredJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [region, setRegion] = useState(SUPPORTED_REGIONS[0]);
  const [searchQuery, setSearchQuery] = useState('');
  const [wishlistIds, setWishlistIds] = useState(() => loadStoredJson(WISHLIST_STORAGE_KEY, ['fs-1']));
  const [cartItems, setCartItems] = useState(() => loadStoredJson(CART_STORAGE_KEY, []));
  const [promoCode, setPromoCode] = useState('');
  const [shippingSpeed, setShippingSpeed] = useState('standard');
  const [lastOrder, setLastOrder] = useState(() => loadStoredJson(LAST_ORDER_STORAGE_KEY, null));
  const [toast, setToast] = useState(null);

  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
  }, [cartItems]);

  useEffect(() => {
    localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlistIds));
  }, [wishlistIds]);

  const showToast = useCallback((message, type = 'cart') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast((current) => (current?.message === message ? null : current));
    }, 2600);
  }, []);

  const handleToggleWishlist = (productId) => {
    setWishlistIds((prev) => {
      const exists = prev.includes(productId);
      showToast(
        exists ? 'Removed item from your wishlist.' : 'Saved item to your wishlist.',
        'wishlist'
      );
      return exists ? prev.filter((id) => id !== productId) : [...prev, productId];
    });
  };

  const handleClearWishlist = () => {
    setWishlistIds([]);
    showToast('Cleared all saved wishlist items.', 'wishlist');
  };

  const handleAddToCart = (product, quantity = 1, selectedVariations = {}) => {
    const variationKey = JSON.stringify(selectedVariations);
    setCartItems((prev) => {
      const existing = prev.find(
        (item) => item.id === product.id && (item.variationKey || '{}') === variationKey
      );
      if (existing) {
        return prev.map((item) =>
          item.id === product.id && (item.variationKey || '{}') === variationKey
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, { ...product, quantity, selectedVariations, variationKey }];
    });
    showToast(`Added ${quantity}x "${product.name}" to your cart.`, 'cart');
  };

  const handleUpdateCartQuantity = (productId, variationKey = '{}', nextQty) => {
    if (nextQty <= 0) {
      handleRemoveCartItem(productId, variationKey);
      return;
    }
    setCartItems((prev) =>
      prev.map((item) =>
        item.id === productId && (item.variationKey || '{}') === variationKey
          ? { ...item, quantity: nextQty }
          : item
      )
    );
  };

  const handleRemoveCartItem = (productId, variationKey = '{}') => {
    setCartItems((prev) =>
      prev.filter(
        (item) => !(item.id === productId && (item.variationKey || '{}') === variationKey)
      )
    );
    showToast('Removed item from your cart.', 'cart');
  };

  const handleClearCart = () => {
    setCartItems([]);
    setPromoCode('');
  };

  const handleOrderComplete = (order) => {
    setLastOrder(order);
    localStorage.setItem(LAST_ORDER_STORAGE_KEY, JSON.stringify(order));
    setCartItems([]);
    setPromoCode('');
    showToast(`Order ${order.id} confirmed!`, 'cart');
  };

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900">
      <Navbar
        region={region}
        onRegionChange={setRegion}
        cartCount={cartCount}
        wishlistCount={wishlistIds.length}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      <div className="flex-1">
        <Routes>
          <Route
            path="/"
            element={
              <HomePage
                region={region}
                wishlistIds={wishlistIds}
                onToggleWishlist={handleToggleWishlist}
                onAddToCart={handleAddToCart}
              />
            }
          />
          <Route path="/categories" element={<CategoriesPage />} />
          <Route
            path="/category/:slug"
            element={
              <CatalogPage
                region={region}
                wishlistIds={wishlistIds}
                onToggleWishlist={handleToggleWishlist}
                onAddToCart={handleAddToCart}
                onSearchChange={setSearchQuery}
              />
            }
          />
          <Route
            path="/search"
            element={
              <CatalogPage
                region={region}
                wishlistIds={wishlistIds}
                onToggleWishlist={handleToggleWishlist}
                onAddToCart={handleAddToCart}
                onSearchChange={setSearchQuery}
              />
            }
          />
          <Route
            path="/product/:id"
            element={
              <ProductDetailsPage
                region={region}
                wishlistIds={wishlistIds}
                onToggleWishlist={handleToggleWishlist}
                onAddToCart={handleAddToCart}
              />
            }
          />
          <Route
            path="/seller/store/:sellerId"
            element={
              <StorefrontPage
                region={region}
                wishlistIds={wishlistIds}
                onToggleWishlist={handleToggleWishlist}
                onAddToCart={handleAddToCart}
              />
            }
          />

          {/* Customer Auth & Account Routes */}
          <Route path="/account/login" element={<LoginPage />} />
          <Route path="/account/register" element={<RegisterPage />} />
          <Route path="/account/verify-email" element={<VerifyEmailPage />} />
          <Route path="/account/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/account/reset-password" element={<ResetPasswordPage />} />
          <Route
            path="/account"
            element={
              <ProtectedRoute>
                <AccountDashboardPage
                  region={region}
                  wishlistIds={wishlistIds}
                  onToggleWishlist={handleToggleWishlist}
                  onAddToCart={handleAddToCart}
                />
              </ProtectedRoute>
            }
          />
          <Route
            path="/account/:section"
            element={
              <ProtectedRoute>
                <AccountDashboardPage
                  region={region}
                  wishlistIds={wishlistIds}
                  onToggleWishlist={handleToggleWishlist}
                  onAddToCart={handleAddToCart}
                />
              </ProtectedRoute>
            }
          />

          {/* Phase 5: Wishlist, Cart, Checkout & Order Confirmation */}
          <Route
            path="/wishlist"
            element={
              <WishlistPage
                region={region}
                wishlistIds={wishlistIds}
                onToggleWishlist={handleToggleWishlist}
                onClearWishlist={handleClearWishlist}
                onAddToCart={handleAddToCart}
              />
            }
          />
          <Route
            path="/cart"
            element={
              <CartPage
                cartItems={cartItems}
                region={region}
                promoCode={promoCode}
                onApplyPromoCode={setPromoCode}
                shippingSpeed={shippingSpeed}
                onChangeShippingSpeed={setShippingSpeed}
                onUpdateQuantity={handleUpdateCartQuantity}
                onRemoveItem={handleRemoveCartItem}
                onClearCart={handleClearCart}
              />
            }
          />
          <Route
            path="/checkout"
            element={
              <CheckoutPage
                cartItems={cartItems}
                region={region}
                promoCode={promoCode}
                shippingSpeed={shippingSpeed}
                onOrderComplete={handleOrderComplete}
              />
            }
          />
          <Route
            path="/order-confirmation"
            element={<OrderConfirmationPage lastOrder={lastOrder} region={region} />}
          />

          <Route
            path="/seller/*"
            element={
              <PlaceholderPage
                title="ORYVANTA Seller Hub"
                phaseHint="Phase 7 & 8: Seller Marketplace"
                description="Separate seller registration, storefront creation, product uploads, analytics charts, and payouts will be built in Phases 7 and 8."
              />
            }
          />
          <Route
            path="/admin/*"
            element={
              <PlaceholderPage
                title="Administrator Dashboard"
                phaseHint="Phase 9: Admin Control Center"
                description="Platform sales overview, seller approvals, product moderation, commissions, and payouts arrive in Phase 9."
              />
            }
          />
          <Route
            path="*"
            element={
              <PlaceholderPage
                title="ORYVANTA Marketplace Page"
                phaseHint="Upcoming Phase"
                description="This route is prepared in the ORYVANTA router and will be implemented in its scheduled phase."
              />
            }
          />
        </Routes>
      </div>

      <Footer />
      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
