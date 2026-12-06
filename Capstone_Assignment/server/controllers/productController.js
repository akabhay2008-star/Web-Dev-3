const path = require('path');
const mongoose = require('mongoose');
const Product = require('../models/Product');
const Category = require('../models/Category');
const Cart = require('../models/Cart');
const Wishlist = require('../models/Wishlist');
const Review = require('../models/Review');
const AppError = require('../utils/AppError');

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const getProducts = async (req, res, next) => {
  try {
    const {
      search,
      category,
      minPrice,
      maxPrice,
      inStock,
      status,
      includeInactive,
      sort = 'newest',
      page = 1,
      limit = 12,
    } = req.query;

    const filter = {};
    const isAdmin = req.user && req.user.role === 'admin';

    // Only admins can view inactive products; storefront customers only see active items
    if (isAdmin && includeInactive === 'true') {
      if (status && ['active', 'inactive'].includes(status)) {
        filter.status = status;
      }
    } else {
      filter.status = 'active';
    }

    if (search && search.trim()) {
      const regex = new RegExp(escapeRegex(search.trim()), 'i');
      filter.$or = [{ name: regex }, { description: regex }];
    }

    if (category && category.trim() && category !== 'all') {
      if (mongoose.Types.ObjectId.isValid(category)) {
        filter.categoryId = category;
      } else {
        const catDoc = await Category.findOne({ slug: category.toLowerCase().trim() });
        if (!catDoc) {
          return res.status(200).json({
            success: true,
            products: [],
            pagination: { total: 0, page: 1, limit: Number(limit) || 12, pages: 0 },
          });
        }
        filter.categoryId = catDoc._id;
      }
    }

    if (minPrice !== undefined && minPrice !== '') {
      const min = Number(minPrice);
      if (!Number.isNaN(min) && min >= 0) {
        filter.price = { ...(filter.price || {}), $gte: min };
      }
    }

    if (maxPrice !== undefined && maxPrice !== '') {
      const max = Number(maxPrice);
      if (!Number.isNaN(max) && max >= 0) {
        filter.price = { ...(filter.price || {}), $lte: max };
      }
    }

    if (inStock === 'true') {
      filter.stock = { $gt: 0 };
    }

    const sortOptions = {
      newest: { createdAt: -1 },
      price_asc: { price: 1 },
      price_desc: { price: -1 },
      rating: { averageRating: -1, numReviews: -1 },
      name: { name: 1 },
    };
    const sortQuery = sortOptions[sort] || sortOptions.newest;

    const currentPage = Math.max(1, parseInt(page, 10) || 1);
    const pageLimit = Math.min(50, Math.max(1, parseInt(limit, 10) || 12));
    const skip = (currentPage - 1) * pageLimit;

    const [products, total] = await Promise.all([
      Product.find(filter)
        .populate('categoryId', 'name slug')
        .sort(sortQuery)
        .skip(skip)
        .limit(pageLimit)
        .lean(),
      Product.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      products,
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

const getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id).populate('categoryId', 'name slug');
    if (!product) {
      return next(new AppError('Product not found.', 404));
    }

    const isAdmin = req.user && req.user.role === 'admin';
    if (product.status !== 'active' && !isAdmin) {
      return next(new AppError('Product is currently unavailable.', 404));
    }

    res.status(200).json({
      success: true,
      product,
    });
  } catch (error) {
    next(error);
  }
};

const createProduct = async (req, res, next) => {
  try {
    const { name, description, price, images, categoryId, stock, variants, status } = req.body;

    const category = await Category.findById(categoryId);
    if (!category) {
      return next(new AppError('Selected category does not exist.', 400));
    }

    const sanitizedImages = Array.isArray(images)
      ? images.map((img) => String(img).trim()).filter(Boolean)
      : [];

    if (sanitizedImages.length === 0) {
      return next(new AppError('Please provide at least one product image URL or upload.', 400));
    }

    const sanitizedVariants = Array.isArray(variants)
      ? variants
          .filter((v) => v && (v.size?.trim() || v.color?.trim()))
          .map((v) => ({
            size: (v.size || '').trim(),
            color: (v.color || '').trim(),
          }))
      : [];

    const product = await Product.create({
      name: name.trim(),
      description: description.trim(),
      price: Number(price),
      images: sanitizedImages,
      categoryId,
      stock: Number(stock),
      variants: sanitizedVariants,
      status: status || 'active',
    });

    await product.populate('categoryId', 'name slug');

    res.status(201).json({
      success: true,
      message: 'Product created successfully.',
      product,
    });
  } catch (error) {
    next(error);
  }
};

const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return next(new AppError('Product not found.', 404));
    }

    const { name, description, price, images, categoryId, stock, variants, status } = req.body;

    if (categoryId) {
      const category = await Category.findById(categoryId);
      if (!category) {
        return next(new AppError('Selected category does not exist.', 400));
      }
      product.categoryId = categoryId;
    }

    if (name !== undefined) product.name = name.trim();
    if (description !== undefined) product.description = description.trim();
    if (price !== undefined) product.price = Number(price);
    if (stock !== undefined) product.stock = Number(stock);
    if (status !== undefined) product.status = status;

    if (images !== undefined) {
      const sanitizedImages = Array.isArray(images)
        ? images.map((img) => String(img).trim()).filter(Boolean)
        : [];
      if (sanitizedImages.length === 0) {
        return next(new AppError('At least one product image is required.', 400));
      }
      product.images = sanitizedImages;
    }

    if (variants !== undefined) {
      product.variants = Array.isArray(variants)
        ? variants
            .filter((v) => v && (v.size?.trim() || v.color?.trim()))
            .map((v) => ({
              size: (v.size || '').trim(),
              color: (v.color || '').trim(),
            }))
        : [];
    }

    await product.save();
    await product.populate('categoryId', 'name slug');

    res.status(200).json({
      success: true,
      message: 'Product updated successfully.',
      product,
    });
  } catch (error) {
    next(error);
  }
};

const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return next(new AppError('Product not found.', 404));
    }

    await Promise.all([
      product.deleteOne(),
      Cart.updateMany({}, { $pull: { items: { productId: product._id } } }),
      Wishlist.updateMany({}, { $pull: { productIds: product._id } }),
      Review.deleteMany({ productId: product._id }),
    ]);

    res.status(200).json({
      success: true,
      message: 'Product deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

const uploadProductImages = async (req, res, next) => {
  try {
    if (!req.files || req.files.length === 0) {
      return next(new AppError('Please select at least one image file to upload.', 400));
    }

    let urls;
    if (process.env.BLOB_READ_WRITE_TOKEN) {
      const { put } = await import('@vercel/blob');
      urls = await Promise.all(
        req.files.map(async (file) => {
          const ext = path.extname(file.originalname || '').toLowerCase() || '.jpg';
          const safeName =
            path
              .basename(file.originalname || 'image', ext)
              .replace(/[^a-zA-Z0-9_-]/g, '_')
              .slice(0, 40) || 'image';
          const blob = await put(`products/${Date.now()}-${safeName}${ext}`, file.buffer, {
            access: 'public',
            contentType: file.mimetype,
            addRandomSuffix: true,
          });
          return blob.url;
        })
      );
    } else if (process.env.VERCEL) {
      return next(new AppError('Cloud image storage is not configured on this deployment.', 503));
    } else {
      urls = req.files.map((file) => `/uploads/custom/${file.filename}`);
    }

    res.status(201).json({
      success: true,
      message: 'Images uploaded successfully.',
      urls,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  uploadProductImages,
};
