const Order = require('../models/Order');
const Product = require('../models/Product');
const Category = require('../models/Category');
const User = require('../models/User');

const getAdminStats = async (req, res, next) => {
  try {
    const LOW_STOCK_THRESHOLD = 5;

    const [
      totalOrders,
      totalProducts,
      totalCategories,
      totalCustomers,
      revenueResult,
      ordersByStatus,
      lowStockItems,
      outOfStockCount,
      recentOrders,
    ] = await Promise.all([
      Order.countDocuments({}),
      Product.countDocuments({}),
      Category.countDocuments({}),
      User.countDocuments({ role: 'customer' }),
      Order.aggregate([
        { $match: { paymentStatus: 'paid', orderStatus: { $ne: 'Cancelled' } } },
        { $group: { _id: null, totalRevenue: { $sum: '$totals.total' }, paidOrders: { $sum: 1 } } },
      ]),
      Order.aggregate([
        { $group: { _id: '$orderStatus', count: { $sum: 1 } } },
      ]),
      Product.find({ stock: { $lte: LOW_STOCK_THRESHOLD } })
        .populate('categoryId', 'name')
        .sort({ stock: 1 })
        .limit(12)
        .lean(),
      Product.countDocuments({ stock: 0 }),
      Order.find({})
        .populate('userId', 'name email')
        .sort({ createdAt: -1 })
        .limit(6)
        .lean(),
    ]);

    const totalRevenue = revenueResult[0]?.totalRevenue || 0;
    const paidOrdersCount = revenueResult[0]?.paidOrders || 0;

    res.status(200).json({
      success: true,
      stats: {
        totalOrders,
        paidOrdersCount,
        totalRevenue,
        totalProducts,
        totalCategories,
        totalCustomers,
        outOfStockCount,
        lowStockThreshold: LOW_STOCK_THRESHOLD,
        lowStockItems,
        ordersByStatus,
        recentOrders,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAdminStats };
