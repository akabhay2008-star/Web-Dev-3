const express = require('express');
const { body, param } = require('express-validator');
const {
  getCategories,
  getCategoryBySlug,
  createCategory,
  updateCategory,
  deleteCategory,
} = require('../controllers/categoryController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const validate = require('../middleware/validateMiddleware');

const router = express.Router();

router.get('/', getCategories);
router.get('/:slug', getCategoryBySlug);

router.post(
  '/',
  protect,
  authorize('admin'),
  [
    body('name').trim().isLength({ min: 2, max: 60 }).withMessage('Category name must be 2-60 characters.'),
    body('slug').optional({ values: 'falsy' }).trim().isLength({ min: 2, max: 60 }),
    body('description').optional().trim().isLength({ max: 300 }),
  ],
  validate,
  createCategory
);

router.put(
  '/:id',
  protect,
  authorize('admin'),
  [
    param('id').isMongoId().withMessage('Invalid category ID.'),
    body('name').optional().trim().isLength({ min: 2, max: 60 }).withMessage('Category name must be 2-60 characters.'),
    body('slug').optional({ values: 'falsy' }).trim().isLength({ min: 2, max: 60 }),
    body('description').optional().trim().isLength({ max: 300 }),
  ],
  validate,
  updateCategory
);

router.delete(
  '/:id',
  protect,
  authorize('admin'),
  [param('id').isMongoId().withMessage('Invalid category ID.')],
  validate,
  deleteCategory
);

module.exports = router;
