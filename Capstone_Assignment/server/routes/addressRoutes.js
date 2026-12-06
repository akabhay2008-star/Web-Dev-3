const express = require('express');
const { body, param } = require('express-validator');
const {
  getAddresses,
  createAddress,
  updateAddress,
  deleteAddress,
  setDefaultAddress,
} = require('../controllers/addressController');
const { protect } = require('../middleware/authMiddleware');
const validate = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(protect);

const addressValidation = [
  body('fullName').trim().isLength({ min: 2, max: 100 }).withMessage('Full name is required.'),
  body('phone')
    .trim()
    .matches(/^[0-9+\-\s()]{7,15}$/)
    .withMessage('Please enter a valid phone number.'),
  body('line1').trim().isLength({ min: 3, max: 200 }).withMessage('Address line 1 is required.'),
  body('line2').optional().trim().isLength({ max: 200 }),
  body('city').trim().isLength({ min: 2, max: 80 }).withMessage('City is required.'),
  body('state').trim().isLength({ min: 2, max: 80 }).withMessage('State is required.'),
  body('pincode')
    .trim()
    .matches(/^[A-Za-z0-9\-\s]{4,10}$/)
    .withMessage('Please enter a valid pincode.'),
];

router.get('/', getAddresses);
router.post('/', addressValidation, validate, createAddress);

router.put(
  '/:id',
  [param('id').isMongoId().withMessage('Invalid address ID.'), ...addressValidation],
  validate,
  updateAddress
);

router.delete(
  '/:id',
  [param('id').isMongoId().withMessage('Invalid address ID.')],
  validate,
  deleteAddress
);

router.patch(
  '/:id/default',
  [param('id').isMongoId().withMessage('Invalid address ID.')],
  validate,
  setDefaultAddress
);

module.exports = router;
