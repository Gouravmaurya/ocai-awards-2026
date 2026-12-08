const express = require('express');
const { body } = require('express-validator');
const { submitNomination, getMyNominations } = require('../controllers/nominationController');
const { protect } = require('../middleware/auth');
const { validateRequest } = require('../middleware/validate');

const router = express.Router();

router.use(protect);

router.post(
  '/',
  [
    body('awardCategory').isMongoId().withMessage('Valid award category ID is required'),
    body('nominateFor').isIn(['self', 'someone']).withMessage('nominateFor must be self or someone'),
    body('nomineeName').trim().notEmpty().withMessage('Nominee name is required'),
    body('ageGroup').isIn(['8-17', '18-25', '26-40', '41+']).withMessage('Valid age group is required'),
    body('mobile').trim().notEmpty().withMessage('Mobile number is required'),
    body('email').trim().isEmail().withMessage('Valid nominee email is required'),
    body('socialMediaUrl').trim().isURL({ require_protocol: true }).withMessage('Valid social media URL (including https://) is required'),
    body('biography').trim().isLength({ min: 20 }).withMessage('Biography must be at least 20 characters'),
  ],
  validateRequest,
  submitNomination
);

router.get('/me', getMyNominations);

module.exports = router;
