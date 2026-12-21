import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import Category from '../models/Category.js';
import User from '../models/User.js';
import SellerProfile from '../models/SellerProfile.js';
import Product from '../models/Product.js';

const CATEGORIES_SEED = [
  { name: 'Electronics', slug: 'electronics', icon: 'Tv', subcategories: ['Headphones', 'Power Solutions', 'Smart TVs'] },
  { name: 'Mobile Phones', slug: 'mobile-phones', icon: 'Smartphone', subcategories: ['iPhones', 'Android Phones', 'Tablets'] },
  { name: 'Computers', slug: 'computers', icon: 'Laptop', subcategories: ['MacBooks', 'Windows Laptops', 'Peripherals'] },
  { name: 'Fashion', slug: 'fashion', icon: 'Shirt', subcategories: ['Men’s Wear', 'Women’s Wear', 'Native & Senator'] },
  { name: 'Shoes', slug: 'shoes', icon: 'Footprints', subcategories: ['Running Shoes', 'Sneakers', 'Formal Leather'] },
  { name: 'Watches', slug: 'watches', icon: 'Watch', subcategories: ['Smartwatches', 'Automatic', 'Chronographs'] },
  { name: 'Beauty & Personal Care', slug: 'beauty-personal-care', icon: 'Sparkles', subcategories: ['Skincare', 'Sunscreen', 'Fragrances'] },
  { name: 'Home & Kitchen', slug: 'home-kitchen', icon: 'UtensilsCrossed', subcategories: ['Kitchen Appliances', 'Coffee & Tea', 'Cookware'] },
  { name: 'Furniture', slug: 'furniture', icon: 'Armchair', subcategories: ['Office Chairs', 'Desks', 'Sofas'] },
  { name: 'Groceries', slug: 'groceries', icon: 'ShoppingBasket', subcategories: ['Rice & Grains', 'Cooking Oils', 'Beverages'] },
  { name: 'Sports & Fitness', slug: 'sports-fitness', icon: 'Dumbbell', subcategories: ['Strength Training', 'Cardio', 'Activewear'] },
  { name: 'Automotive', slug: 'automotive', icon: 'Car', subcategories: ['Car Electronics', 'Maintenance', 'Safety'] },
  { name: 'Toys & Games', slug: 'toys-games', icon: 'Gamepad2', subcategories: ['Console Gaming', 'Controllers', 'STEM Toys'] },
  { name: 'Baby Products', slug: 'baby-products', icon: 'Baby', subcategories: ['Strollers', 'Feeding', 'Monitors'] },
  { name: 'Books & Stationery', slug: 'books-stationery', icon: 'BookOpen', subcategories: ['Notebooks', 'Fine Writing', 'Office'] },
];

const SELLERS_SEED = [
  { sellerCode: 'sel-1', storeName: 'Lagos Tech Hub', slug: 'lagos-tech-hub', location: 'Victoria Island, Lagos', specialty: 'Audio, Laptops & Accessories', badge: 'Official Store', initials: 'LT', color: 'bg-[#0B1A33] text-white' },
  { sellerCode: 'sel-2', storeName: 'Apex Mobile NG', slug: 'apex-mobile-ng', location: 'Ikeja, Lagos', specialty: 'Unlocked Flagship Smartphones', badge: 'Top Rated', initials: 'AM', color: 'bg-blue-600 text-white' },
  { sellerCode: 'sel-3', storeName: 'AsoEbi Couture', slug: 'asoebi-couture', location: 'Lekki, Lagos', specialty: 'Contemporary African Fashion', badge: 'Verified Maker', initials: 'AC', color: 'bg-indigo-700 text-white' },
  { sellerCode: 'sel-4', storeName: 'Zaria Home & Living', slug: 'zaria-home-living', location: 'Wuse II, Abuja', specialty: 'Kitchen & Ergonomic Furniture', badge: 'Fast Dispatch', initials: 'ZH', color: 'bg-slate-800 text-white' },
  { sellerCode: 'sel-5', storeName: 'ChronoVault Global', slug: 'chronovault-global', location: 'London • Ships Worldwide', specialty: 'Luxury & Everyday Watches', badge: 'Global Seller', initials: 'CV', color: 'bg-blue-900 text-white' },
  { sellerCode: 'sel-6', storeName: 'Stride Athletics', slug: 'stride-athletics', location: 'Surulere, Lagos', specialty: 'Footwear & Fitness Gear', badge: 'Verified Seller', initials: 'SA', color: 'bg-sky-700 text-white' },
  { sellerCode: 'sel-7', storeName: 'Abuja Glow Studio', slug: 'abuja-glow-studio', location: 'Maitama, Abuja', specialty: 'Skincare & Beauty', badge: 'Authentic Partner', initials: 'AG', color: 'bg-indigo-600 text-white' },
  { sellerCode: 'sel-8', storeName: 'LittleHaven Store', slug: 'littlehaven-store', location: 'Ikoyi, Lagos', specialty: 'Baby Gear & Strollers', badge: 'Trusted Family', initials: 'LH', color: 'bg-teal-700 text-white' },
  { sellerCode: 'sel-9', storeName: 'Vanguard Press & Paper', slug: 'vanguard-press-paper', location: 'Yaba, Lagos', specialty: 'Books & Stationery', badge: 'Verified Store', initials: 'VP', color: 'bg-slate-700 text-white' },
  { sellerCode: 'sel-10', storeName: 'Eko Fresh Mart', slug: 'eko-fresh-mart', location: 'Maryland, Lagos', specialty: 'Nigerian Pantry Staples', badge: 'Fresh Certified', initials: 'EF', color: 'bg-emerald-700 text-white' },
  { sellerCode: 'sel-11', storeName: 'AutoGrid Nigeria', slug: 'autogrid-nigeria', location: 'Port Harcourt, Nigeria', specialty: 'Automotive Safety & Gear', badge: 'Verified Seller', initials: 'AN', color: 'bg-slate-900 text-white' },
];

const PRODUCTS_SEED = [
  { externalId: 'fs-1', sellerCode: 'sel-1', name: 'Sony WH-1000XM5 Wireless Noise-Canceling Headphones', brand: 'Sony', category: 'Electronics', categorySlug: 'electronics', priceNGN: 425000, previousPriceNGN: 540000, stock: 14, totalStock: 60, soldCount: 840, freeShipping: true, badge: 'Flash Deal', sections: ['flash'], images: ['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=700&q=80'] },
  { externalId: 'fs-2', sellerCode: 'sel-2', name: 'Apple iPhone 15 Pro 256GB — Natural Titanium (Unlocked)', brand: 'Apple', category: 'Mobile Phones', categorySlug: 'mobile-phones', priceNGN: 1490000, previousPriceNGN: 1720000, stock: 7, totalStock: 40, soldCount: 620, freeShipping: true, badge: 'Hot Deal', sections: ['flash', 'best-selling'], images: ['https://images.unsplash.com/photo-1695048133142-1a20484d2569?auto=format&fit=crop&w=700&q=80'] },
  { externalId: 'fs-3', sellerCode: 'sel-4', name: 'Ninja DualZone 7.6L Smart Digital Air Fryer — Stainless', brand: 'Ninja', category: 'Home & Kitchen', categorySlug: 'home-kitchen', priceNGN: 168000, previousPriceNGN: 235000, stock: 19, totalStock: 80, soldCount: 510, freeShipping: true, badge: '29% Off', sections: ['flash'], images: ['https://images.unsplash.com/photo-1585515320310-259814833e62?auto=format&fit=crop&w=700&q=80'] },
  { externalId: 'fs-4', sellerCode: 'sel-5', name: 'Seiko Presage Automatic Cocktail Time — Blue Dial', brand: 'Seiko', category: 'Watches', categorySlug: 'watches', priceNGN: 515000, previousPriceNGN: 650000, stock: 5, totalStock: 25, soldCount: 145, freeShipping: false, badge: 'Limited', sections: ['flash'], images: ['https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=700&q=80'] },
  { externalId: 'fs-5', sellerCode: 'sel-1', name: 'Logitech MX Master 3S Wireless Performance Mouse', brand: 'Logitech', category: 'Computers', categorySlug: 'computers', priceNGN: 129000, previousPriceNGN: 165000, stock: 22, totalStock: 75, soldCount: 730, freeShipping: true, badge: 'Fast Ship', sections: ['flash'], images: ['https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=700&q=80'] },
  { externalId: 'bs-1', sellerCode: 'sel-2', name: 'Apple MacBook Air 13.6" M3 Chip 16GB RAM 512GB SSD', brand: 'Apple', category: 'Computers', categorySlug: 'computers', priceNGN: 2150000, previousPriceNGN: 2380000, stock: 18, soldCount: 410, freeShipping: true, badge: 'Best Seller', sections: ['best-selling'], images: ['https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=700&q=80'] },
  { externalId: 'bs-2', sellerCode: 'sel-6', name: 'Nike Air Zoom Pegasus 41 Running Sneakers — Navy/White', brand: 'Nike', category: 'Shoes', categorySlug: 'shoes', priceNGN: 148000, previousPriceNGN: 185000, stock: 34, soldCount: 920, freeShipping: true, badge: 'Top Rated', sections: ['best-selling'], images: ['https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=700&q=80'] },
  { externalId: 'bs-3', sellerCode: 'sel-7', name: 'La Roche-Posay Anthelios UV Fluid + Vitamin C Serum Set', brand: 'La Roche-Posay', category: 'Beauty & Personal Care', categorySlug: 'beauty-personal-care', priceNGN: 54500, previousPriceNGN: 68000, stock: 65, soldCount: 1290, freeShipping: false, badge: 'Authentic', sections: ['best-selling'], images: ['https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=700&q=80'] },
  { externalId: 'bs-4', sellerCode: 'sel-4', name: 'Herman Studio Ergonomic Mesh Office Chair with Lumbar Support', brand: 'Herman Studio', category: 'Furniture', categorySlug: 'furniture', priceNGN: 245000, previousPriceNGN: 310000, stock: 11, soldCount: 380, freeShipping: true, badge: 'Best Seller', sections: ['best-selling'], images: ['https://images.unsplash.com/photo-1580480055273-228ff5388ef8?auto=format&fit=crop&w=700&q=80'] },
  { externalId: 'rec-2', sellerCode: 'sel-3', name: 'Tailored Senator Linen Two-Piece Suit — Deep Navy', brand: 'AsoEbi Couture', category: 'Fashion', categorySlug: 'fashion', priceNGN: 82000, previousPriceNGN: 105000, stock: 28, soldCount: 640, freeShipping: true, badge: 'Made in NG', sections: ['recommended'], images: ['https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=700&q=80'] },
  { externalId: 'cat-2', sellerCode: 'sel-10', name: 'Ofada Heritage Stone-Milled Nigerian Rice 5kg + Pepper Sauce Pack', brand: 'Eko Harvest', category: 'Groceries', categorySlug: 'groceries', priceNGN: 24500, previousPriceNGN: 29000, stock: 110, soldCount: 1640, freeShipping: false, badge: 'Fresh Stock', sections: ['catalog'], images: ['https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=700&q=80'] },
  { externalId: 'cat-3', sellerCode: 'sel-11', name: 'NOCO Boost Plus GB40 1000A Portable Car Jump Starter & Power Bank', brand: 'NOCO', category: 'Automotive', categorySlug: 'automotive', priceNGN: 158000, previousPriceNGN: 190000, stock: 21, soldCount: 310, freeShipping: true, badge: 'Road Essential', sections: ['catalog'], images: ['https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&w=700&q=80'] },
];

async function runSeed() {
  await connectDB();

  // 1. Seed Categories
  for (const cat of CATEGORIES_SEED) {
    await Category.findOneAndUpdate({ slug: cat.slug }, cat, { upsert: true, new: true });
  }

  // 2. Seed Demo Customer & Admin
  const existingCustomer = await User.findOne({ email: 'chidi@oryvanta.com' });
  if (!existingCustomer) {
    await User.create({
      fullName: 'Chidi Okonkwo',
      email: 'chidi@oryvanta.com',
      phone: '+234 803 456 7890',
      country: 'Nigeria',
      passwordHash: 'Oryvanta123!',
      role: 'customer',
      isEmailVerified: true,
      addresses: [
        {
          label: 'Home (Lekki Phase 1)',
          recipientName: 'Chidi Okonkwo',
          phone: '+234 803 456 7890',
          street: '14 Admiralty Way, Lekki Phase 1',
          city: 'Lagos',
          state: 'Lagos State',
          country: 'Nigeria',
          postalCode: '106104',
          isDefault: true,
        },
      ],
    });
  }

  const existingAdmin = await User.findOne({ email: 'admin@oryvanta.com' });
  if (!existingAdmin) {
    await User.create({
      fullName: 'ORYVANTA Administrator',
      email: 'admin@oryvanta.com',
      phone: '+234 800 000 0001',
      country: 'Nigeria',
      passwordHash: 'AdminOryvanta2026!',
      role: 'admin',
      isEmailVerified: true,
    });
  }

  // 3. Seed Seller Users & Profiles
  const sellerMap = new Map();
  for (const s of SELLERS_SEED) {
    const email = `${s.slug}@sellers.oryvanta.com`;
    let sellerUser = await User.findOne({ email });
    if (!sellerUser) {
      sellerUser = await User.create({
        fullName: `${s.storeName} Owner`,
        email,
        phone: '+234 809 000 0000',
        country: 'Nigeria',
        passwordHash: 'SellerOryvanta2026!',
        role: 'seller',
        isEmailVerified: true,
      });
    }

    const profile = await SellerProfile.findOneAndUpdate(
      { sellerCode: s.sellerCode },
      {
        user: sellerUser._id,
        sellerCode: s.sellerCode,
        storeName: s.storeName,
        slug: s.slug,
        location: s.location,
        specialty: s.specialty,
        badge: s.badge,
        initials: s.initials,
        color: s.color,
        status: 'approved',
      },
      { upsert: true, new: true }
    );
    sellerMap.set(s.sellerCode, profile);
  }

  // 4. Seed Products
  for (const p of PRODUCTS_SEED) {
    const sellerProfile = sellerMap.get(p.sellerCode);
    await Product.findOneAndUpdate(
      { externalId: p.externalId },
      {
        externalId: p.externalId,
        sellerProfile: sellerProfile._id,
        sellerName: sellerProfile.storeName,
        sellerVerified: true,
        name: p.name,
        brand: p.brand,
        sku: `ORY-${p.externalId.toUpperCase()}`,
        category: p.category,
        categorySlug: p.categorySlug,
        description: `${p.name} supplied directly by ${sellerProfile.storeName} with ORYVANTA Buyer Protection.`,
        images: p.images,
        priceNGN: p.priceNGN,
        previousPriceNGN: p.previousPriceNGN,
        stock: p.stock,
        totalStock: p.totalStock,
        soldCount: p.soldCount,
        freeShipping: p.freeShipping,
        shipsFrom: sellerProfile.location,
        badge: p.badge,
        sections: p.sections,
        approvalStatus: 'approved',
        rating: 4.8,
        reviewsCount: 24,
      },
      { upsert: true, new: true }
    );
  }

  console.log('ORYVANTA database seeded successfully!');
  await mongoose.disconnect();
}

runSeed().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
