import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    externalProductId: { type: String },
    name: { type: String, required: true },
    image: { type: String },
    quantity: { type: Number, required: true, min: 1 },
    unitPriceNGN: { type: Number, required: true, min: 0 },
    selectedVariations: { type: Map, of: String, default: {} },
  },
  { _id: false }
);

const sellerShipmentSchema = new mongoose.Schema(
  {
    shipmentId: { type: String, required: true },
    sellerProfile: { type: mongoose.Schema.Types.ObjectId, ref: 'SellerProfile', required: true },
    sellerName: { type: String, required: true },
    shipsFrom: { type: String, default: 'Lagos, Nigeria' },
    items: [orderItemSchema],
    subtotalNGN: { type: Number, required: true, min: 0 },
    shippingFeeNGN: { type: Number, required: true, min: 0 },
    commissionRate: { type: Number, required: true, default: 0.08 },
    commissionAmountNGN: { type: Number, required: true, min: 0 },
    sellerEarningsNGN: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: [
        'pending_payment',
        'confirmed',
        'processing',
        'shipped',
        'in_transit',
        'delivered',
        'cancelled',
        'refund_requested',
        'refunded',
      ],
      default: 'confirmed',
    },
    trackingCode: { type: String, default: '' },
    estimatedArrival: { type: String, default: '2–3 business days' },
  },
  { _id: true }
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, required: true, unique: true, index: true },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    guestEmail: { type: String, lowercase: true, trim: true },
    deliveryAddress: {
      recipientName: { type: String, required: true },
      phone: { type: String, required: true },
      street: { type: String, required: true },
      city: { type: String, required: true },
      state: { type: String, required: true },
      country: { type: String, required: true },
      postalCode: { type: String, default: '' },
    },
    regionCode: { type: String, default: 'NG' },
    currency: { type: String, default: 'NGN' },
    promoCode: { type: String, default: null },
    subtotalNGN: { type: Number, required: true, min: 0 },
    shippingNGN: { type: Number, required: true, min: 0 },
    discountNGN: { type: Number, default: 0, min: 0 },
    totalNGN: { type: Number, required: true, min: 0 },
    paymentMethod: {
      type: String,
      enum: ['Paystack', 'Flutterwave', 'Pay on Delivery'],
      required: true,
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'verified', 'failed', 'pay_on_delivery', 'refunded'],
      default: 'pending',
    },
    paymentReference: { type: String, default: '' },
    orderStatus: {
      type: String,
      enum: ['pending', 'confirmed', 'partially_shipped', 'delivered', 'cancelled'],
      default: 'confirmed',
    },
    shipments: [sellerShipmentSchema],
  },
  { timestamps: true }
);

export default mongoose.model('Order', orderSchema);
