import mongoose from 'mongoose';

const sellerProfileSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    sellerCode: { type: String, unique: true, sparse: true },
    storeName: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    accountType: { type: String, enum: ['individual', 'business'], default: 'business' },
    businessRegistrationNumber: { type: String, trim: true, default: '' },
    specialty: { type: String, trim: true, default: '' },
    location: { type: String, required: true, trim: true },
    country: { type: String, default: 'Nigeria' },
    badge: { type: String, default: 'Verified Seller' },
    initials: { type: String, trim: true, maxlength: 4 },
    color: { type: String, default: 'bg-[#0B1A33] text-white' },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'suspended'],
      default: 'pending',
      index: true,
    },
    commissionRate: { type: Number, default: 0.08, min: 0, max: 0.5 },
    walletBalanceNGN: { type: Number, default: 0, min: 0 },
    totalSalesNGN: { type: Number, default: 0, min: 0 },
    payoutBank: {
      bankName: { type: String, default: '' },
      accountNumber: { type: String, default: '' },
      accountName: { type: String, default: '' },
    },
    rating: { type: Number, default: 4.8 },
    reviewsCount: { type: Number, default: 0 },
    productsCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model('SellerProfile', sellerProfileSchema);
