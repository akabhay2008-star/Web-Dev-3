const Category = require('../models/Category');
const Product = require('../models/Product');
const AppError = require('../utils/AppError');

const toSlug = (text) =>
  text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');

const getCategories = async (req, res, next) => {
  try {
    const categories = await Category.find().sort({ name: 1 }).lean();
    const counts = await Product.aggregate([
      { $match: { status: 'active' } },
      { $group: { _id: '$categoryId', count: { $sum: 1 } } },
    ]);

    const countMap = new Map(counts.map((c) => [c._id.toString(), c.count]));
    const enriched = categories.map((cat) => ({
      ...cat,
      productCount: countMap.get(cat._id.toString()) || 0,
    }));

    res.status(200).json({
      success: true,
      categories: enriched,
    });
  } catch (error) {
    next(error);
  }
};

const getCategoryBySlug = async (req, res, next) => {
  try {
    const category = await Category.findOne({ slug: req.params.slug.toLowerCase() });
    if (!category) {
      return next(new AppError('Category not found.', 404));
    }

    res.status(200).json({
      success: true,
      category,
    });
  } catch (error) {
    next(error);
  }
};

const createCategory = async (req, res, next) => {
  try {
    const { name, slug, description } = req.body;
    const generatedSlug = toSlug(slug || name);

    if (!generatedSlug) {
      return next(new AppError('A valid category name or slug is required.', 400));
    }

    const existing = await Category.findOne({
      $or: [{ name: new RegExp(`^${name.trim()}$`, 'i') }, { slug: generatedSlug }],
    });
    if (existing) {
      return next(new AppError('A category with this name or slug already exists.', 409));
    }

    const category = await Category.create({
      name: name.trim(),
      slug: generatedSlug,
      description: description ? description.trim() : '',
    });

    res.status(201).json({
      success: true,
      message: 'Category created successfully.',
      category,
    });
  } catch (error) {
    next(error);
  }
};

const updateCategory = async (req, res, next) => {
  try {
    const { name, slug, description } = req.body;
    const category = await Category.findById(req.params.id);
    if (!category) {
      return next(new AppError('Category not found.', 404));
    }

    if (name !== undefined) category.name = name.trim();
    if (slug !== undefined) category.slug = toSlug(slug);
    else if (name !== undefined && !req.body.keepSlug) category.slug = toSlug(name);
    if (description !== undefined) category.description = description.trim();

    await category.save();

    res.status(200).json({
      success: true,
      message: 'Category updated successfully.',
      category,
    });
  } catch (error) {
    next(error);
  }
};

const deleteCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return next(new AppError('Category not found.', 404));
    }

    const linkedProducts = await Product.countDocuments({ categoryId: category._id });
    if (linkedProducts > 0) {
      return next(
        new AppError(
          `Cannot delete "${category.name}" because ${linkedProducts} product(s) belong to it. Reassign or remove those products first.`,
          400
        )
      );
    }

    await category.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Category deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCategories,
  getCategoryBySlug,
  createCategory,
  updateCategory,
  deleteCategory,
};
