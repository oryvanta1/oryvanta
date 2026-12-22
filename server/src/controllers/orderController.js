import '../models/SellerProfile.js';
import Order from '../models/Order.js';
import Product from '../models/Product.js';

const SERVER_PROMO_CODES = {
  ORYVANTA10: { type: 'percent', value: 10 },
  WELCOME5000: { type: 'fixedNGN', value: 5000 },
  FREESHIP: { type: 'freeShipping', value: 0 },
};

export async function createOrder(req, res, next) {
  try {
    const {
      items,
      deliveryAddress,
      regionCode = 'NG',
      currency = 'NGN',
      promoCode,
      shippingSpeed = 'standard',
      paymentMethod,
      guestEmail,
    } = req.body;

    if (paymentMethod !== 'Pay on Delivery' || regionCode !== 'NG') {
      return res.status(400).json({ message: 'Only Nigerian Pay on Delivery orders are currently available.' });
    }
    if (!Array.isArray(items) || items.length === 0 || items.length > 100) {
      return res.status(400).json({ message: 'Cart items cannot be empty.' });
    }
    if (!deliveryAddress?.recipientName || !deliveryAddress?.street || !deliveryAddress?.city) {
      return res.status(400).json({ message: 'Complete delivery address is required.' });
    }

    // Group items by authoritative DB product & seller records
    const sellerMap = new Map();
    let subtotalNGN = 0;

    for (const reqItem of items) {
      const qty = Number(reqItem.quantity);
      if (!Number.isSafeInteger(qty) || qty < 1 || qty > 100) return res.status(400).json({ message: 'Invalid quantity.' });
      const isObjectId = /^[0-9a-fA-F]{24}$/.test(reqItem.productId);
      const product = await Product.findOne(
        isObjectId ? { _id: reqItem.productId } : { externalId: reqItem.productId }
      ).populate('sellerProfile');

      if (!product || product.approvalStatus !== 'approved') {
        return res.status(404).json({ message: `Product "${reqItem.productId}" is unavailable.` });
      }
      if (product.stock < qty) {
        return res.status(400).json({
          message: `Insufficient stock for "${product.name}". Only ${product.stock} left.`,
        });
      }

      const lineSubtotal = product.priceNGN * qty;
      subtotalNGN += lineSubtotal;

      const sellerKey = String(product.sellerProfile._id);
      if (!sellerMap.has(sellerKey)) {
        sellerMap.set(sellerKey, {
          sellerProfile: product.sellerProfile,
          items: [],
          subtotalNGN: 0,
          allFreeDomestic: true,
        });
      }

      const group = sellerMap.get(sellerKey);
      group.subtotalNGN += lineSubtotal;
      if (!product.freeShipping) group.allFreeDomestic = false;
      group.items.push({
        product: product._id,
        externalProductId: product.externalId,
        name: product.name,
        image: product.images[0],
        quantity: qty,
        unitPriceNGN: product.priceNGN,
        selectedVariations: reqItem.selectedVariations || {},
      });
    }

    const isNigeria = regionCode === 'NG';
    const normalizedPromo = promoCode ? String(promoCode).trim().toUpperCase() : '';
    const promo = SERVER_PROMO_CODES[normalizedPromo] || null;
    const baseDomesticFee = shippingSpeed === 'express' ? 5500 : 3500;
    const baseIntlFee = shippingSpeed === 'express' ? 36000 : 24000;

    const orderNumber = `ORY-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const shipments = [];
    let shippingNGN = 0;
    let idx = 0;

    for (const group of sellerMap.values()) {
      idx += 1;
      let shipFee = 0;
      if (isNigeria) {
        if (group.allFreeDomestic && shippingSpeed === 'standard') shipFee = 0;
        else if (group.allFreeDomestic && shippingSpeed === 'express') shipFee = 2500;
        else shipFee = baseDomesticFee;
      } else {
        shipFee = group.allFreeDomestic ? Math.round(baseIntlFee * 0.75) : baseIntlFee;
      }

      if (promo?.type === 'freeShipping' && isNigeria && shippingSpeed === 'standard') {
        shipFee = 0;
      }

      shippingNGN += shipFee;
      const commissionRate = group.sellerProfile.commissionRate ?? 0.08;
      const commissionAmountNGN = Math.round(group.subtotalNGN * commissionRate);
      const sellerEarningsNGN = group.subtotalNGN - commissionAmountNGN;

      shipments.push({
        shipmentId: `${orderNumber}-S${idx}`,
        sellerProfile: group.sellerProfile._id,
        sellerName: group.sellerProfile.storeName,
        shipsFrom: group.sellerProfile.location,
        items: group.items,
        subtotalNGN: group.subtotalNGN,
        shippingFeeNGN: shipFee,
        commissionRate,
        commissionAmountNGN,
        sellerEarningsNGN,
        status: paymentMethod === 'Pay on Delivery' ? 'confirmed' : 'pending_payment',
        estimatedArrival: isNigeria ? '1–3 business days' : '5–8 business days',
      });
    }

    let discountNGN = 0;
    if (promo?.type === 'percent') {
      discountNGN = Math.round((subtotalNGN * promo.value) / 100);
    } else if (promo?.type === 'fixedNGN') {
      discountNGN = Math.min(subtotalNGN, promo.value);
    }

    const totalNGN = Math.max(0, subtotalNGN + shippingNGN - discountNGN);

    if (totalNGN > 500000) return res.status(400).json({ message: 'Order exceeds Pay on Delivery limit.' });
    const order = await Order.create({
      orderNumber,
      customer: req.user?._id,
      guestEmail: guestEmail || req.user?.email,
      deliveryAddress,
      regionCode,
      currency,
      promoCode: promo ? normalizedPromo : null,
      subtotalNGN,
      shippingNGN,
      discountNGN,
      totalNGN,
      paymentMethod,
      paymentStatus: paymentMethod === 'Pay on Delivery' ? 'pay_on_delivery' : 'pending',
      orderStatus: paymentMethod === 'Pay on Delivery' ? 'confirmed' : 'pending',
      shipments,
    });

    // Reserve stock for confirmed POD orders immediately (online gateway orders reserve on verified webhook/callback in Phase 10)
    if (paymentMethod === 'Pay on Delivery') {
      for (const shipment of shipments) {
        for (const item of shipment.items) {
          await Product.findByIdAndUpdate(item.product, {
            $inc: { stock: -item.quantity, soldCount: item.quantity },
          });
        }
      }
    }

    res.status(201).json({ order });
  } catch (err) {
    next(err);
  }
}

export async function getMyOrders(req, res, next) {
  try {
    const orders = await Order.find({ customer: req.user._id }).sort({ createdAt: -1 });
    res.json({ orders });
  } catch (err) {
    next(err);
  }
}

export async function getOrderByOrderNumber(req, res, next) {
  try {
    const order = await Order.findOne({ orderNumber: req.params.orderNumber.toUpperCase(), customer: req.user._id });
    if (!order) {
      return res.status(404).json({ message: 'Order not found.' });
    }
    res.json({ order });
  } catch (err) {
    next(err);
  }
}
