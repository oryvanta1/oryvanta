import { FEATURED_SELLERS } from './mockMarketplaceData';

export const ALL_SELLERS = [
  ...FEATURED_SELLERS,
  {
    id: 'sel-6',
    name: 'Stride Athletics',
    specialty: 'Performance Footwear & Fitness Gear',
    location: 'Surulere, Lagos',
    rating: 4.7,
    reviews: '2.1k',
    productsCount: 190,
    badge: 'Verified Seller',
    initials: 'SA',
    color: 'bg-sky-700 text-white',
  },
  {
    id: 'sel-7',
    name: 'Abuja Glow Studio',
    specialty: 'Authentic Skincare & Beauty',
    location: 'Maitama, Abuja',
    rating: 4.8,
    reviews: '3.4k',
    productsCount: 245,
    badge: 'Authentic Partner',
    initials: 'AG',
    color: 'bg-indigo-600 text-white',
  },
  {
    id: 'sel-8',
    name: 'LittleHaven Store',
    specialty: 'Baby Gear, Strollers & Nursery',
    location: 'Ikoyi, Lagos',
    rating: 4.9,
    reviews: '980',
    productsCount: 130,
    badge: 'Trusted Family',
    initials: 'LH',
    color: 'bg-teal-700 text-white',
  },
  {
    id: 'sel-9',
    name: 'Vanguard Press & Paper',
    specialty: 'Books, Executive Stationery & Gifts',
    location: 'Yaba, Lagos',
    rating: 4.7,
    reviews: '1.1k',
    productsCount: 410,
    badge: 'Verified Store',
    initials: 'VP',
    color: 'bg-slate-700 text-white',
  },
  {
    id: 'sel-10',
    name: 'Eko Fresh Mart',
    specialty: 'Nigerian Pantry Staples & Groceries',
    location: 'Maryland, Lagos',
    rating: 4.8,
    reviews: '5.3k',
    productsCount: 380,
    badge: 'Fresh Certified',
    initials: 'EF',
    color: 'bg-emerald-700 text-white',
  },
  {
    id: 'sel-11',
    name: 'AutoGrid Nigeria',
    specialty: 'Automotive Tools & Safety Electronics',
    location: 'GRA Phase II, Port Harcourt',
    rating: 4.8,
    reviews: '860',
    productsCount: 145,
    badge: 'Verified Seller',
    initials: 'AN',
    color: 'bg-navy-800 text-white',
  },
];

export function getSellerById(sellerId) {
  return ALL_SELLERS.find((s) => s.id === sellerId) || ALL_SELLERS[0];
}

const PRODUCT_GALLERY_EXTRAS = {
  'fs-1': [
    'https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=800&q=80',
  ],
  'fs-2': [
    'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?auto=format&fit=crop&w=800&q=80',
  ],
  'bs-1': [
    'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?auto=format&fit=crop&w=800&q=80',
  ],
  'bs-2': [
    'https://images.unsplash.com/photo-1460353581641-37baddab0fa2?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=800&q=80',
  ],
  'rec-2': [
    'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1593030761757-71fae45fa0e7?auto=format&fit=crop&w=800&q=80',
  ],
};

function getVariationsForCategory(product) {
  switch (product.categorySlug) {
    case 'mobile-phones':
      return [
        { name: 'Color', options: ['Natural Titanium', 'Deep Navy', 'Obsidian Black'] },
        { name: 'Storage', options: ['256GB', '512GB', '1TB'] },
      ];
    case 'computers':
      return [
        { name: 'Finish', options: ['Midnight', 'Space Gray', 'Silver'] },
        { name: 'Configuration', options: ['16GB / 512GB', '24GB / 1TB'] },
      ];
    case 'fashion':
      return [
        { name: 'Color', options: ['Deep Navy', 'Charcoal', 'Ivory Sand'] },
        { name: 'Size', options: ['M', 'L', 'XL', 'XXL'] },
      ];
    case 'shoes':
      return [
        { name: 'Colorway', options: ['Navy / White', 'Espresso', 'Triple Black'] },
        { name: 'EU Size', options: ['41', '42', '43', '44', '45'] },
      ];
    case 'watches':
      return [
        { name: 'Strap', options: ['Stainless Steel', 'Full-Grain Leather', 'Navy Fluoroelastomer'] },
        { name: 'Case Size', options: ['40mm', '44mm'] },
      ];
    case 'groceries':
      return [{ name: 'Pack Weight', options: ['5kg Family Pack', '10kg Value Sack'] }];
    case 'furniture':
      return [
        { name: 'Finish', options: ['Matte Black / Navy', 'Natural Oak', 'Slate Gray'] },
      ];
    default:
      return [
        { name: 'Color', options: ['Deep Navy', 'Midnight Black', 'Silver'] },
        { name: 'Edition', options: ['Standard Warranty', 'Extended 2-Year Care'] },
      ];
  }
}

export function getProductDetails(product) {
  if (!product) return null;

  const extraImages = PRODUCT_GALLERY_EXTRAS[product.id] || [
    'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80',
  ];

  const images = [product.image, ...extraImages.filter((url) => url !== product.image)];
  const variations = getVariationsForCategory(product);
  const seller = getSellerById(product.sellerId);

  return {
    ...product,
    sku: `ORY-${product.id.toUpperCase()}-${product.categorySlug.slice(0, 3).toUpperCase()}`,
    images,
    variations,
    sellerProfile: seller,
    description: `${product.name} is sourced directly through ${product.seller}, a verified merchant on ORYVANTA. Built for reliability and everyday performance, every order includes sealed original packaging, serial/authenticity verification, and buyer protection from checkout to doorstep delivery.`,
    highlights: [
      `100% authentic ${product.brand} product supplied by ${product.seller}`,
      `Dispatched from ${product.shipsFrom} with live shipment tracking`,
      'Covered by ORYVANTA 7-day return & escrow-backed buyer protection',
      product.freeShipping
        ? 'Qualifies for Free Express Delivery across major Nigerian cities'
        : 'Calculated transparent domestic & international courier rates at checkout',
    ],
    specs: [
      { label: 'Brand', value: product.brand },
      { label: 'Department', value: product.category },
      { label: 'Ships From', value: product.shipsFrom },
      { label: 'Availability', value: `${product.stock} units ready to ship` },
      { label: 'Warranty & Returns', value: '7-Day ORYVANTA Buyer Protection' },
      { label: 'Seller Verification', value: product.sellerVerified ? 'Verified Merchant' : 'Standard' },
    ],
    reviews: [
      {
        id: 'rev-1',
        author: 'Chinedu O.',
        location: 'Lagos, Nigeria',
        rating: 5,
        date: '3 days ago',
        verified: true,
        title: 'Genuine product and arrived within 24 hours',
        comment: `Ordered from ${product.seller} and received it neatly sealed in Lekki the next afternoon. Build quality and packaging matched expectations completely.`,
        helpful: 19,
      },
      {
        id: 'rev-2',
        author: 'Amina B.',
        location: 'Abuja, Nigeria',
        rating: 5,
        date: '1 week ago',
        verified: true,
        title: 'Great value compared to local retail',
        comment:
          'Tracking updated at every step from dispatch to delivery. Very happy with the customer service and overall finish.',
        helpful: 11,
      },
      {
        id: 'rev-3',
        author: 'Tunde K.',
        location: 'London, UK',
        rating: 4,
        date: '2 weeks ago',
        verified: true,
        title: 'Smooth international checkout in GBP',
        comment:
          'Bought this as a gift delivered to family in Ikeja while paying in GBP. Conversion was transparent and confirmation was instant.',
        helpful: 7,
      },
    ],
  };
}
