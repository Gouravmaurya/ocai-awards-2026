const mongoose = require('mongoose');

const awardCategorySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Award title is required'],
      unique: true,
      trim: true,
      maxlength: [120, 'Award title cannot exceed 120 characters'],
    },
    description: {
      type: String,
      required: [true, 'Award description is required'],
      trim: true,
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },
    eligibilityCriteria: {
      type: String,
      required: [true, 'Eligibility criteria is required'],
      trim: true,
      maxlength: [1000, 'Eligibility criteria cannot exceed 1000 characters'],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('AwardCategory', awardCategorySchema);
