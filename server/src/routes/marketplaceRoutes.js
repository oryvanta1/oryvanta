import express from 'express';
import mongoose from 'mongoose';
import crypto from 'crypto';
import User from '../models/User.js';
import SellerProfile from '../models/SellerProfile.js';
import Product from '../models/Product.js';
import { protect, authorize, signAuthToken } from '../middleware/authMiddleware.js';
import { authLimiter } from '../middleware/rateLimiters.js';
import { tryVerificationEmail } from '../services/accountEmail.js';

const router = express.Router();
const text = (v, max = 200) => typeof v === 'string' ? v.trim().slice(0, max) : '';
const fail = (res, status, message) => res.status(status).json({ message });

router.post('/register', authLimiter, async (req, res, next) => {
  const { fullName, email, password, storeName, location, accountType } = req.body;
  const name = text(fullName, 100), normalizedEmail = text(email, 254).toLowerCase();
  const store = text(storeName, 100), loc = text(location, 150);
  if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail) ||
      typeof password !== 'string' || password.length < 8 || Buffer.byteLength(password) > 72 ||
      store.length < 2 || !loc || !['individual', 'business'].includes(accountType)) {
    return fail(res, 400, 'Provide valid account and store details. Password must be at least 8 characters and at most 72 bytes.');
  }
  const verificationCode = String(crypto.randomInt(100000, 1000000));
  const verificationHash = crypto.createHash('sha256').update(verificationCode).digest('hex');
  const session = await mongoose.startSession();
  try {
    let user, profile;
    await session.withTransaction(async () => {
      [user] = await User.create([{ fullName: name, email: normalizedEmail, passwordHash: password, role: 'seller', emailVerificationCodeHash: verificationHash, emailVerificationExpires: new Date(Date.now() + 1800000) }], { session });
      const slug = store.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'store';
      [profile] = await SellerProfile.create([{ user: user._id, storeName: store, slug: slug + '-' + crypto.randomBytes(4).toString('hex'),
        location: loc, accountType, status: 'pending', badge: 'Seller', initials: store.split(' ').map(w => w[0]).join('').slice(0, 3).toUpperCase() }], { session });
    });
    const emailDelivery = process.env.NODE_ENV === 'development' ? 'development' : await tryVerificationEmail(normalizedEmail, verificationCode);
    res.status(201).json({ emailDelivery, token: signAuthToken(user._id, 'seller'), user: {
      id: user._id, fullName: user.fullName, email: user.email, role: 'seller', isEmailVerified: false,
      addresses: [], notifications: []
    }, seller: profile });
  } catch (err) {
    if (err.code === 11000) return fail(res, 409, 'An account or store already exists.');
    next(err);
  } finally { await session.endSession(); }
});

router.get('/me', protect, authorize('seller'), async (req, res, next) => {
  try {
    const seller = await SellerProfile.findOne({ user: req.user._id });
    if (!seller) return fail(res, 404, 'Seller profile not found.');
    const products = await Product.find({ sellerProfile: seller._id }).sort({ createdAt: -1 });
    res.json({ seller, products });
  } catch (err) { next(err); }
});

router.post('/upload-signature', protect, authorize('seller'), async (req, res, next) => {
  try {
    if (!await SellerProfile.exists({ user: req.user._id, status: 'approved' })) return fail(res, 403, 'Seller approval is required.');
    const { CLOUDINARY_CLOUD_NAME: cloud, CLOUDINARY_API_KEY: key, CLOUDINARY_API_SECRET: secret } = process.env;
    if (!cloud || !key || !secret) return fail(res, 503, 'Image uploads are not configured. Use an HTTPS image URL.');
    const timestamp = Math.floor(Date.now() / 1000);
    const folder = 'oryvanta/' + req.user._id;
    const signature = crypto.createHash('sha1').update('folder=' + folder + '&timestamp=' + timestamp + secret).digest('hex');
    res.json({ cloud, key, timestamp, folder, signature });
  } catch (err) { next(err); }
});

router.post('/products', protect, authorize('seller'), async (req, res, next) => {
  try {
    const seller = await SellerProfile.findOne({ user: req.user._id, status: 'approved' });
    if (!seller) return fail(res, 403, 'Seller approval is required.');
    const { name, brand, category, categorySlug, description, images, priceNGN, stock, variations } = req.body;
    const price = Number(priceNGN), qty = Number(stock);
    if (!text(name) || !text(brand) || !text(category) || !/^[a-z0-9-]{1,80}$/.test(categorySlug || '') ||
        !text(description, 5000) || !Number.isFinite(price) || price <= 0 || !Number.isSafeInteger(qty) || qty < 0 ||
        !Array.isArray(images) || images.length < 1 || images.length > 8 ||
        !images.every(u => typeof u === 'string' && /^https:\/\/[^\s]+$/i.test(u) && u.length < 2048)) {
      return fail(res, 400, 'Provide valid product details, stock, price and HTTPS image URLs.');
    }
    const groups = Array.isArray(variations) ? variations : [];
    if (groups.length > 10 || groups.some(g => !g || !text(g.name, 80) || !Array.isArray(g.options) ||
      !g.options.length || g.options.length > 30 || g.options.some(o => !text(o, 80)))) return fail(res, 400, 'Invalid variations.');
    const product = await Product.create({
      sellerProfile: seller._id, sellerName: seller.storeName, sellerVerified: true,
      name: text(name), brand: text(brand), category: text(category), categorySlug,
      description: text(description, 5000), images, priceNGN: price, stock: qty, totalStock: qty,
      variations: groups.map(g => ({ name: text(g.name, 80), options: g.options.map(o => text(o, 80)) })),
      shipsFrom: seller.location, approvalStatus: 'pending', rating: 0
    });
    res.status(201).json({ product });
  } catch (err) { next(err); }
});

router.patch('/products/:id', protect, authorize('seller'), async (req, res, next) => {
  try {
    const seller = await SellerProfile.findOne({ user: req.user._id, status: 'approved' });
    if (!seller || !mongoose.isValidObjectId(req.params.id)) return fail(res, 403, 'Seller approval and a valid product are required.');
    const { name, brand, description, priceNGN, stock, images } = req.body;
    const price = Number(priceNGN), qty = Number(stock);
    if (!text(name) || !text(brand) || !text(description, 5000) || !Number.isFinite(price) || price <= 0 ||
        !Number.isSafeInteger(qty) || qty < 0 || !Array.isArray(images) || !images.length || images.length > 8 ||
        !images.every(u => typeof u === 'string' && /^https:\/\/[^\s]+$/i.test(u) && u.length < 2048))
      return fail(res, 400, 'Invalid product details.');
    const product = await Product.findOneAndUpdate({ _id: req.params.id, sellerProfile: seller._id }, {
      name: text(name), brand: text(brand), description: text(description, 5000),
      priceNGN: price, stock: qty, images, approvalStatus: 'pending'
    }, { new: true, runValidators: true });
    if (!product) return fail(res, 404, 'Product not found.');
    res.json({ product });
  } catch (err) { next(err); }
});

router.get('/admin/queue', protect, authorize('admin'), async (_req, res, next) => {
  try {
    const [sellers, products] = await Promise.all([
      SellerProfile.find({ status: 'pending' }).populate('user', 'fullName email').sort({ createdAt: -1 }),
      Product.find({ approvalStatus: 'pending' }).sort({ createdAt: -1 })
    ]);
    res.json({ sellers, products });
  } catch (err) { next(err); }
});
router.patch('/admin/sellers/:id', protect, authorize('admin'), async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id) || !['approved', 'rejected'].includes(req.body.status)) return fail(res, 400, 'Invalid decision.');
    const seller = await SellerProfile.findOneAndUpdate({ _id: req.params.id, status: 'pending' }, { status: req.body.status }, { new: true });
    if (!seller) return fail(res, 404, 'Pending seller not found.');
    res.json({ seller });
  } catch (err) { next(err); }
});
router.patch('/admin/products/:id', protect, authorize('admin'), async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id) || !['approved', 'rejected'].includes(req.body.status)) return fail(res, 400, 'Invalid decision.');
    const product = await Product.findOne({ _id: req.params.id, approvalStatus: 'pending' });
    if (!product) return fail(res, 404, 'Pending product not found.');
    if (req.body.status === 'approved' && !await SellerProfile.exists({ _id: product.sellerProfile, status: 'approved' })) return fail(res, 403, 'Seller must be approved.');
    product.approvalStatus = req.body.status;
    await product.save();
    res.json({ product });
  } catch (err) { next(err); }
});
export default router;
