import '../models/SellerProfile.js';
import Category from '../models/Category.js';
import Product from '../models/Product.js';

export async function getCategories(_req, res, next) {
  try {
    const categories = await Category.find({ isActive: true }).sort({ name: 1 });
    res.json({ categories });
  } catch (err) {
    next(err);
  }
}

export async function getProducts(req, res, next) {
  try {
    const {
      q,
      category,
      minPrice,
      maxPrice,
      minRating,
      verifiedOnly,
      onSale,
      freeShipping,
      flash,
      sort = 'featured',
      limit = 50,
    } = req.query;

    const filter = { approvalStatus: 'approved' };

    if (category && category !== 'all') {
      filter.categorySlug = String(category).toLowerCase();
    }
    if (flash === 'true') {
      filter.sections = 'flash';
    }
    if (verifiedOnly === 'true') {
      filter.sellerVerified = true;
    }
    if (freeShipping === 'true') {
      filter.freeShipping = true;
    }
    if (minRating) {
      filter.rating = { $gte: Number(minRating) };
    }
    if (minPrice || maxPrice) {
      filter.priceNGN = {};
      if (minPrice) filter.priceNGN.$gte = Number(minPrice);
      if (maxPrice) filter.priceNGN.$lte = Number(maxPrice);
    }
    if (onSale === 'true') {
      filter.$expr = { $gt: ['$previousPriceNGN', '$priceNGN'] };
    }
    if (q) {
      const escaped = String(q).trim().slice(0, 100).replace(/[.*+?^\${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      filter.$or = [{ name: regex }, { brand: regex }, { category: regex }, { sellerName: regex }];
    }

    const sortMap = {
      featured: { isSponsored: -1, createdAt: -1 },
      'best-selling': { soldCount: -1 },
      'price-asc': { priceNGN: 1 },
      'price-desc': { priceNGN: -1 },
      rating: { rating: -1 },
      newest: { createdAt: -1 },
    };

    const products = await Product.find(filter)
      .populate('sellerProfile', 'storeName slug badge location rating reviewsCount initials color')
      .sort(sortMap[sort] || sortMap.featured)
      .limit(Math.min(100, Number(limit) || 50));

    res.json({ count: products.length, products });
  } catch (err) {
    next(err);
  }
}

export async function getProductById(req, res, next) {
  try {
    const { id } = req.params;
    const isObjectId = /^[0-9a-fA-F]{24}$/.test(id);
    const query = { ...(isObjectId ? { _id: id } : { externalId: id }), approvalStatus: 'approved' };

    const product = await Product.findOne(query).populate(
      'sellerProfile',
      'storeName slug badge location rating reviewsCount productsCount initials color'
    );

    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    res.json({ product });
  } catch (err) {
    next(err);
  }
}

export async function addProductReview(req, res, next) {
  try {
    const { id } = req.params;
    const { rating, title, comment } = req.body;

    if (!rating || !comment) {
      return res.status(400).json({ message: 'Rating and comment are required.' });
    }

    const isObjectId = /^[0-9a-fA-F]{24}$/.test(id);
    const product = await Product.findOne(isObjectId ? { _id: id } : { externalId: id });
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    product.reviews.unshift({
      user: req.user._id,
      author: req.user.fullName,
      location: req.user.country || 'Verified Customer',
      rating: Math.min(5, Math.max(1, Number(rating))),
      title: title ? String(title).trim() : '',
      comment: String(comment).trim(),
      verified: true,
    });

    const totalScore = product.reviews.reduce((sum, r) => sum + r.rating, 0);
    product.reviewsCount = product.reviews.length;
    product.rating = Number((totalScore / product.reviews.length).toFixed(1));
    await product.save();

    res.status(201).json({ product });
  } catch (err) {
    next(err);
  }
}
