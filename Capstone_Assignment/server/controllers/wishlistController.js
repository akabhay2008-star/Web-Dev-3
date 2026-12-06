const Wishlist = require('../models/Wishlist');
const Product = require('../models/Product');
const AppError = require('../utils/AppError');

const populateWishlist = async (wishlistDoc) => {
  await wishlistDoc.populate({
    path: 'productIds',
    select: 'name price images stock status averageRating numReviews categoryId variants',
    populate: { path: 'categoryId', select: 'name slug' },
  });

  // Remove stale null references if any product was deleted
  const validProducts = wishlistDoc.productIds.filter((p) => p && p.status === 'active');
  if (validProducts.length !== wishlistDoc.productIds.length) {
    wishlistDoc.productIds = validProducts.map((p) => p._id);
    await wishlistDoc.save();
  }

  return validProducts;
};

const getWishlist = async (req, res, next) => {
  try {
    let wishlist = await Wishlist.findOne({ userId: req.user._id });
    if (!wishlist) {
      wishlist = await Wishlist.create({ userId: req.user._id, productIds: [] });
    }

    const products = await populateWishlist(wishlist);
    res.status(200).json({
      success: true,
      products,
    });
  } catch (error) {
    next(error);
  }
};

const addToWishlist = async (req, res, next) => {
  try {
    const { productId } = req.body;
    const product = await Product.findById(productId);
    if (!product || product.status !== 'active') {
      return next(new AppError('Product not found or unavailable.', 404));
    }

    const wishlist = await Wishlist.findOneAndUpdate(
      { userId: req.user._id },
      { $addToSet: { productIds: product._id } },
      { new: true, upsert: true }
    );

    const products = await populateWishlist(wishlist);
    res.status(200).json({
      success: true,
      message: 'Saved to wishlist.',
      products,
    });
  } catch (error) {
    next(error);
  }
};

const removeFromWishlist = async (req, res, next) => {
  try {
    const wishlist = await Wishlist.findOneAndUpdate(
      { userId: req.user._id },
      { $pull: { productIds: req.params.productId } },
      { new: true }
    );

    if (!wishlist) {
      return res.status(200).json({
        success: true,
        message: 'Removed from wishlist.',
        products: [],
      });
    }

    const products = await populateWishlist(wishlist);
    res.status(200).json({
      success: true,
      message: 'Removed from wishlist.',
      products,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
};
