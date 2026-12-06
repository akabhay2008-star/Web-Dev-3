const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Address = require('../models/Address');
const Product = require('../models/Product');
const AppError = require('../utils/AppError');

const FREE_SHIPPING_THRESHOLD = 1500;
const FLAT_SHIPPING_FEE = 99;
const TAX_RATE = 0.1;

const computeTotals = (subtotal) => {
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING_FEE;
  const tax = Math.round(subtotal * TAX_RATE);
  const total = subtotal + shipping + tax;
  return { subtotal, shipping, tax, total };
};

const reserveStockAtomically = async (itemsSnapshot) => {
  const decremented = [];

  for (const item of itemsSnapshot) {
    const updated = await Product.findOneAndUpdate(
      { _id: item.productId, status: 'active', stock: { $gte: item.quantity } },
      { $inc: { stock: -item.quantity } },
      { new: true }
    );

    if (!updated) {
      // Roll back previous stock deductions in this loop
      for (const prev of decremented) {
        await Product.findByIdAndUpdate(prev.productId, { $inc: { stock: prev.quantity } });
      }
      throw new AppError(
        `Insufficient stock for "${item.name}". Please review your cart before retrying payment.`,
        409
      );
    }

    decremented.push({ productId: item.productId, quantity: item.quantity });
  }
};

const restoreOrderStock = async (itemsSnapshot) => {
  await Promise.all(
    itemsSnapshot.map((item) =>
      Product.findByIdAndUpdate(item.productId, { $inc: { stock: item.quantity } })
    )
  );
};

const executeTestPayment = async (order, simulateOutcome, userId, reason = '') => {
  if (order.orderStatus === 'Cancelled') {
    throw new AppError('Cannot process payment for a cancelled order.', 400);
  }
  if (order.paymentStatus === 'paid') {
    throw new AppError('This order has already been paid.', 400);
  }

  if (simulateOutcome === 'failure') {
    order.paymentStatus = 'failed';
    order.paymentDetails = {
      mode: 'TEST_PAYMENT',
      transactionId: `TEST_FAIL_${Date.now()}`,
      failureReason: reason || 'Test payment failed.',
    };
    order.statusHistory.push({
      status: order.orderStatus,
      note: 'Test Payment failed.',
      updatedAt: new Date(),
    });
    await order.save();
    return { paymentSuccess: false, order };
  }

  await reserveStockAtomically(order.itemsSnapshot);

  order.paymentStatus = 'paid';
  order.paymentDetails = {
    mode: 'TEST_PAYMENT',
    transactionId: `TEST_TXN_${Date.now()}`,
    paidAt: new Date(),
    failureReason: '',
  };
  order.statusHistory.push({
    status: 'Placed',
    note: 'Test Payment completed successfully.',
    updatedAt: new Date(),
  });
  await order.save();

  await Cart.findOneAndUpdate({ userId }, { items: [] });

  return { paymentSuccess: true, order };
};

const createOrder = async (req, res, next) => {
  try {
    const { addressId, simulatePayment } = req.body;

    const address = await Address.findOne({ _id: addressId, userId: req.user._id });
    if (!address) {
      return next(new AppError('Selected delivery address was not found.', 404));
    }

    const cart = await Cart.findOne({ userId: req.user._id }).populate('items.productId');
    if (!cart || cart.items.length === 0) {
      return next(new AppError('Your cart is empty. Add products before checking out.', 400));
    }

    const itemsSnapshot = [];
    let subtotal = 0;

    for (const item of cart.items) {
      const product = item.productId;
      if (!product || product.status !== 'active') {
        return next(new AppError('One or more items in your cart are no longer available.', 400));
      }

      if (product.stock < item.quantity) {
        return next(
          new AppError(
            `Only ${product.stock} unit(s) of "${product.name}" remain in stock (you requested ${item.quantity}).`,
            400
          )
        );
      }

      subtotal += product.price * item.quantity;
      itemsSnapshot.push({
        productId: product._id,
        name: product.name,
        image: product.images?.[0] || '',
        price: product.price,
        quantity: item.quantity,
        variant: {
          size: item.variant?.size || '',
          color: item.variant?.color || '',
        },
      });
    }

    const totals = computeTotals(subtotal);

    let order = await Order.create({
      userId: req.user._id,
      addressSnapshot: {
        fullName: address.fullName,
        phone: address.phone,
        line1: address.line1,
        line2: address.line2 || '',
        city: address.city,
        state: address.state,
        pincode: address.pincode,
      },
      itemsSnapshot,
      totals,
      paymentStatus: 'pending',
      paymentDetails: { mode: 'TEST_PAYMENT' },
      orderStatus: 'Placed',
      statusHistory: [
        {
          status: 'Placed',
          note: 'Order created. Awaiting Test Payment.',
          updatedAt: new Date(),
        },
      ],
    });

    if (simulatePayment === 'success' || simulatePayment === 'failure') {
      const result = await executeTestPayment(order, simulatePayment, req.user._id);
      order = result.order;
    }

    res.status(201).json({
      success: true,
      message: 'Order created successfully.',
      order,
    });
  } catch (error) {
    next(error);
  }
};

const payOrderMock = async (req, res, next) => {
  try {
    const { simulateOutcome, reason } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) {
      return next(new AppError('Order not found.', 404));
    }

    if (order.userId.toString() !== req.user._id.toString()) {
      return next(new AppError('You are not authorized to pay for this order.', 403));
    }

    const { paymentSuccess, order: updatedOrder } = await executeTestPayment(
      order,
      simulateOutcome,
      req.user._id,
      reason
    );

    res.status(200).json({
      success: true,
      paymentSuccess,
      message: paymentSuccess
        ? 'Test payment succeeded and order is confirmed.'
        : 'Test payment failed. You can retry anytime.',
      order: updatedOrder,
    });
  } catch (error) {
    next(error);
  }
};

const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      orders,
    });
  } catch (error) {
    next(error);
  }
};

const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).populate('userId', 'name email');
    if (!order) {
      return next(new AppError('Order not found.', 404));
    }

    const isOwner = order.userId?._id?.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      return next(new AppError('You are not authorized to view this order.', 403));
    }

    res.status(200).json({
      success: true,
      order,
    });
  } catch (error) {
    next(error);
  }
};

const cancelMyOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return next(new AppError('Order not found.', 404));
    }

    if (order.userId.toString() !== req.user._id.toString()) {
      return next(new AppError('You are not authorized to cancel this order.', 403));
    }

    if (!['Placed', 'Confirmed'].includes(order.orderStatus)) {
      return next(
        new AppError(
          `Orders with status "${order.orderStatus}" can no longer be cancelled.`,
          400
        )
      );
    }

    if (order.paymentStatus === 'paid') {
      await restoreOrderStock(order.itemsSnapshot);
      order.paymentStatus = 'refunded';
    }

    order.orderStatus = 'Cancelled';
    order.statusHistory.push({
      status: 'Cancelled',
      note: 'Cancelled by customer.',
      updatedAt: new Date(),
    });
    await order.save();

    res.status(200).json({
      success: true,
      message: 'Order cancelled successfully.',
      order,
    });
  } catch (error) {
    next(error);
  }
};

const getAllOrders = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (status && status !== 'all') {
      filter.orderStatus = status;
    }

    const currentPage = Math.max(1, parseInt(page, 10) || 1);
    const pageLimit = Math.min(50, Math.max(1, parseInt(limit, 10) || 20));
    const skip = (currentPage - 1) * pageLimit;

    const [orders, total] = await Promise.all([
      Order.find(filter)
        .populate('userId', 'name email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(pageLimit),
      Order.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      orders,
      pagination: {
        total,
        page: currentPage,
        limit: pageLimit,
        pages: Math.ceil(total / pageLimit),
      },
    });
  } catch (error) {
    next(error);
  }
};

const updateOrderStatus = async (req, res, next) => {
  try {
    const { orderStatus, note } = req.body;
    const order = await Order.findById(req.params.id).populate('userId', 'name email');
    if (!order) {
      return next(new AppError('Order not found.', 404));
    }

    if (order.orderStatus === 'Cancelled') {
      return next(new AppError('Cancelled orders cannot be transitioned to another status.', 400));
    }

    if (order.orderStatus === 'Delivered' && orderStatus !== 'Delivered') {
      return next(new AppError('Delivered orders cannot be reverted.', 400));
    }

    if (orderStatus === 'Cancelled' && order.paymentStatus === 'paid') {
      await restoreOrderStock(order.itemsSnapshot);
      order.paymentStatus = 'refunded';
    }

    order.orderStatus = orderStatus;
    order.statusHistory.push({
      status: orderStatus,
      note: note?.trim() || `Status updated to ${orderStatus} by admin.`,
      updatedAt: new Date(),
    });
    await order.save();

    res.status(200).json({
      success: true,
      message: `Order status updated to ${orderStatus}.`,
      order,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createOrder,
  payOrderMock,
  getMyOrders,
  getOrderById,
  cancelMyOrder,
  getAllOrders,
  updateOrderStatus,
};
