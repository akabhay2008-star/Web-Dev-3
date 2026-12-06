const mongoose = require('mongoose');
const Review = require('../models/Review');
const Product = require('../models/Product');
const AppError = require('../utils/AppError');

const recalculateProductRating = async (productId) => {
  const stats = await Review.aggregate([
    { $match: { productId: new mongoose.Types.ObjectId(productId) } },
    {
      $group: {
        _id: '$productId',
        averageRating: { $avg: '$rating' },
        numReviews: { $sum: 1 },
      },
    },
  ]);

  if (stats.length > 0) {
    await Product.findByIdAndUpdate(productId, {
      averageRating: Number(stats[0].averageRating.toFixed(1)),
      numReviews: stats[0].numReviews,
    });
  } else {
    await Product.findByIdAndUpdate(productId, {
      averageRating: 0,
      numReviews: 0,
    });
  }
};

const getProductReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({ productId: req.params.id })
      .populate('userId', 'name')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      reviews,
    });
  } catch (error) {
    next(error);
  }
};

const upsertReview = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return next(new AppError('Product not found.', 404));
    }

    const { rating, comment } = req.body;

    const review = await Review.findOneAndUpdate(
      { userId: req.user._id, productId: product._id },
      { rating: Number(rating), comment: comment.trim() },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    ).populate('userId', 'name');

    await recalculateProductRating(product._id);

    res.status(201).json({
      success: true,
      message: 'Review saved successfully.',
      review,
    });
  } catch (error) {
    next(error);
  }
};

const deleteReview = async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.reviewId);
    if (!review) {
      return next(new AppError('Review not found.', 404));
    }

    const isOwner = review.userId.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      return next(new AppError('You are not authorized to delete this review.', 403));
    }

    const { productId } = review;
    await review.deleteOne();
    await recalculateProductRating(productId);

    res.status(200).json({
      success: true,
      message: 'Review deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProductReviews,
  upsertReview,
  deleteReview,
};
