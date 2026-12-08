const express = require('express');
const { body } = require('express-validator');
const {
  getDashboardStats,
  getAllNominations,
  updateNominationStatus,
  createAward,
  updateAward,
  getUsers,
  getUserDetails,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');
const { validateRequest } = require('../middleware/validate');

const router = express.Router();

router.use(protect, authorize('admin'));

router.get('/dashboard', getDashboardStats);

router.get('/nominations', getAllNominations);

router.patch(
  '/nominations/:id/status',
  [
    body('status').isIn(['Pending', 'Accepted', 'Rejected']).withMessage('Status must be Pending, Accepted, or Rejected'),
    body('adminRemarks').optional().isString().trim(),
  ],
  validateRequest,
  updateNominationStatus
);

router.post(
  '/awards',
  [
    body('title').trim().notEmpty().withMessage('Award title is required'),
    body('description').trim().notEmpty().withMessage('Award description is required'),
    body('eligibilityCriteria').trim().notEmpty().withMessage('Eligibility criteria is required'),
    body('isActive').optional().isBoolean().withMessage('isActive must be a boolean'),
  ],
  validateRequest,
  createAward
);

router.patch(
  '/awards/:id',
  [
    body('title').optional().trim().notEmpty().withMessage('Title cannot be empty'),
    body('description').optional().trim().notEmpty().withMessage('Description cannot be empty'),
    body('eligibilityCriteria').optional().trim().notEmpty().withMessage('Eligibility criteria cannot be empty'),
    body('isActive').optional().isBoolean().withMessage('isActive must be a boolean'),
  ],
  validateRequest,
  updateAward
);

router.get('/users', getUsers);
router.get('/users/:id', getUserDetails);

module.exports = router;
