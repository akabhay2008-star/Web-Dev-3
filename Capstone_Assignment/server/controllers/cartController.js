const Cart = require('../models/Cart');
const Product = require('../models/Product');
const AppError = require('../utils/AppError');

const FREE_SHIPPING_THRESHOLD = 1500;
const FLAT_SHIPPING_FEE = 99;
const TAX_RATE = 0.1; // 10% GST/tax

const formatCartResponse = async (cartDoc) => {
  if (!cartDoc) {
    return {
      items: [],
      summary: { itemCount: 0, subtotal: 0, shipping: 0, tax: 0, total: 0 },
    };
  }

  await cartDoc.populate('items.productId', 'name price images stock status variants categoryId');

  // Drop references to deleted or deactivated products automatically
  const activeItems = cartDoc.items.filter(
    (item) => item.productId && item.productId.status === 'active'
  );

  if (activeItems.length !== cartDoc.items.length) {
    cartDoc.items = activeItems;
    await cartDoc.save();
  }

  let subtotal = 0;
  let itemCount = 0;

  const items = activeItems.map((item) => {
    const product = item.productId;
    const lineTotal = product.price * item.quantity;
    subtotal += lineTotal;
    itemCount += item.quantity;
    return {
      _id: item._id,
      productId: product._id,
      product,
      quantity: item.quantity,
      variant: item.variant || { size: '', color: '' },
      lineTotal,
    };
  });

  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING_FEE;
  const tax = Math.round(subtotal * TAX_RATE);
  const total = subtotal + shipping + tax;

  return {
    items,
    summary: {
      itemCount,
      subtotal,
      shipping,
      tax,
      total,
      freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
    },
  };
};

const getCart = async (req, res, next) => {
  try {
    let cart = await Cart.findOne({ userId: req.user._id });
    if (!cart) {
      cart = await Cart.create({ userId: req.user._id, items: [] });
    }

    const formatted = await formatCartResponse(cart);
    res.status(200).json({
      success: true,
      ...formatted,
    });
  } catch (error) {
    next(error);
  }
};

const addToCart = async (req, res, next) => {
  try {
    const { productId, quantity = 1, variant = {} } = req.body;
    const qty = parseInt(quantity, 10);

    const product = await Product.findById(productId);
    if (!product || product.status !== 'active') {
      return next(new AppError('Product is unavailable or does not exist.', 404));
    }

    if (product.stock <= 0) {
      return next(new AppError('This product is currently out of stock.', 400));
    }

    const size = (variant.size || '').trim();
    const color = (variant.color || '').trim();

    let cart = await Cart.findOne({ userId: req.user._id });
    if (!cart) {
      cart = new Cart({ userId: req.user._id, items: [] });
    }

    const existingItem = cart.items.find(
      (item) =>
        item.productId.toString() === productId &&
        (item.variant?.size || '') === size &&
        (item.variant?.color || '') === color
    );

    const newQuantity = existingItem ? existingItem.quantity + qty : qty;
    if (newQuantity > product.stock) {
      return next(
        new AppError(`Only ${product.stock} unit(s) of "${product.name}" are available in stock.`, 400)
      );
    }

    if (existingItem) {
      existingItem.quantity = newQuantity;
    } else {
      cart.items.push({
        productId,
        quantity: qty,
        variant: { size, color },
      });
    }

    await cart.save();
    const formatted = await formatCartResponse(cart);

    res.status(200).json({
      success: true,
      message: 'Added to cart.',
      ...formatted,
    });
  } catch (error) {
    next(error);
  }
};

const updateCartItem = async (req, res, next) => {
  try {
    const { itemId } = req.params;
    const qty = parseInt(req.body.quantity, 10);

    const cart = await Cart.findOne({ userId: req.user._id });
    if (!cart) {
      return next(new AppError('Cart not found.', 404));
    }

    const item = cart.items.id(itemId);
    if (!item) {
      return next(new AppError('Cart item not found.', 404));
    }

    const product = await Product.findById(item.productId);
    if (!product || product.status !== 'active') {
      return next(new AppError('This product is no longer available.', 400));
    }

    if (qty > product.stock) {
      return next(
        new AppError(`Only ${product.stock} unit(s) of "${product.name}" are available.`, 400)
      );
    }

    item.quantity = qty;
    await cart.save();
    const formatted = await formatCartResponse(cart);

    res.status(200).json({
      success: true,
      message: 'Cart updated.',
      ...formatted,
    });
  } catch (error) {
    next(error);
  }
};

const removeCartItem = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ userId: req.user._id });
    if (!cart) {
      return next(new AppError('Cart not found.', 404));
    }

    const item = cart.items.id(req.params.itemId);
    if (!item) {
      return next(new AppError('Cart item not found.', 404));
    }

    item.deleteOne();
    await cart.save();
    const formatted = await formatCartResponse(cart);

    res.status(200).json({
      success: true,
      message: 'Item removed from cart.',
      ...formatted,
    });
  } catch (error) {
    next(error);
  }
};

const clearCart = async (req, res, next) => {
  try {
    await Cart.findOneAndUpdate({ userId: req.user._id }, { items: [] }, { upsert: true });
    res.status(200).json({
      success: true,
      message: 'Cart cleared.',
      items: [],
      summary: { itemCount: 0, subtotal: 0, shipping: 0, tax: 0, total: 0 },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
};
