import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    author: { type: String, required: true, trim: true },
    location: { type: String, default: 'Verified Customer' },
    rating: { type: Number, required: true, min: 1, max: 5 },
    title: { type: String, trim: true, default: '' },
    comment: { type: String, required: true, trim: true },
    verified: { type: Boolean, default: true },
    helpful: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const variationGroupSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    options: [{ type: String, required: true }],
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    externalId: { type: String, unique: true, sparse: true },
    sellerProfile: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'SellerProfile',
      required: true,
      index: true,
    },
    sellerName: { type: String, required: true, trim: true },
    sellerVerified: { type: Boolean, default: true },
    name: { type: String, required: true, trim: true, index: 'text' },
    brand: { type: String, required: true, trim: true },
    sku: { type: String, trim: true },
    category: { type: String, required: true, trim: true },
    categorySlug: { type: String, required: true, lowercase: true, index: true },
    description: { type: String, default: '' },
    highlights: [{ type: String }],
    images: [{ type: String, required: true }],
    priceNGN: { type: Number, required: true, min: 0 },
    previousPriceNGN: { type: Number, min: 0 },
    stock: { type: Number, required: true, min: 0, default: 0 },
    totalStock: { type: Number, min: 0 },
    soldCount: { type: Number, default: 0 },
    variations: [variationGroupSchema],
    freeShipping: { type: Boolean, default: false },
    shipsFrom: { type: String, default: 'Lagos, Nigeria' },
    availableCountries: { type: [String], default: ['NG', 'US', 'GB', 'EU', 'GH', 'KE'] },
    badge: { type: String, default: '' },
    sections: { type: [String], default: [] },
    isSponsored: { type: Boolean, default: false },
    approvalStatus: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'approved',
      index: true,
    },
    rating: { type: Number, default: 4.8, min: 0, max: 5 },
    reviewsCount: { type: Number, default: 0 },
    reviews: [reviewSchema],
  },
  { timestamps: true }
);

export default mongoose.model('Product', productSchema);
