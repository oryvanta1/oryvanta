import React, { createContext, useContext, useEffect, useState } from 'react';
import { apiRequest } from '../services/api';

const CatalogContext = createContext(null);

export function normalizeProduct(p) {
  const s = p.sellerProfile && typeof p.sellerProfile === 'object' ? p.sellerProfile : {};
  const sellerId = String(s._id || p.sellerProfile || '');
  const sellerName = s.storeName || p.sellerName || 'Seller';
  const images = Array.isArray(p.images) ? p.images : [];
  return {
    ...p, id: String(p._id || p.id), image: images[0] || '', images,
    seller: sellerName, sellerId, sellerVerified: Boolean(p.sellerVerified),
    sellerProfile: {
      ...s, id: sellerId, name: sellerName, location: s.location || p.shipsFrom || '',
      initials: s.initials || sellerName.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase(),
      color: s.color || 'bg-blue-700 text-white', rating: s.rating || 0
    },
    variations: p.variations || [], sections: p.sections || [], highlights: p.highlights || [],
    specs: [
      { label: 'Brand', value: p.brand },
      { label: 'Category', value: p.category },
      { label: 'Ships from', value: p.shipsFrom },
      { label: 'Stock', value: p.stock }
    ],
    reviews: (p.reviews || []).map(r => ({
      ...r, id: String(r._id), date: r.createdAt ? new Date(r.createdAt).toLocaleDateString() : ''
    }))
  };
}

export function CatalogProvider({ children }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    apiRequest('/products?limit=100').then(data => {
      if (active) setProducts((data.products || []).map(normalizeProduct));
    }).catch(() => {
      if (active) setError('The catalogue could not be loaded. Please try again.');
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [revision]);
  return <CatalogContext.Provider value={{ products, loading, error, refresh: () => setRevision(n => n + 1) }}>{children}</CatalogContext.Provider>;
}
export function useCatalog() { return useContext(CatalogContext); }
