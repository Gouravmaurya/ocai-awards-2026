const mongoose = require('mongoose');

const guardianSchema = new mongoose.Schema(
  {
    name: { type: String, trim: true },
    relationship: { type: String, trim: true },
    mobile: { type: String, trim: true },
    email: { type: String, trim: true, lowercase: true },
  },
  { _id: false }
);

const nominationSchema = new mongoose.Schema(
  {
    nominationId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    submittedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    awardCategory: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'AwardCategory',
      required: true,
      index: true,
    },
    nominateFor: {
      type: String,
      enum: ['self', 'someone'],
      required: [true, 'Please specify whether nominating for self or someone'],
    },
    nomineeName: {
      type: String,
      required: [true, 'Nominee name is required'],
      trim: true,
      maxlength: [120, 'Nominee name cannot exceed 120 characters'],
    },
    ageGroup: {
      type: String,
      enum: ['8-17', '18-25', '26-40', '41+'],
      required: [true, 'Age group is required'],
    },
    mobile: {
      type: String,
      required: [true, 'Mobile number is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Nominee email address is required'],
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid nominee email address'],
    },
    socialMediaUrl: {
      type: String,
      required: [true, 'Social media profile URL is required'],
      trim: true,
    },
    biography: {
      type: String,
      required: [true, 'Introduction or short biography is required'],
      trim: true,
      minlength: [20, 'Biography must be at least 20 characters'],
      maxlength: [2000, 'Biography cannot exceed 2000 characters'],
    },
    guardian: {
      type: guardianSchema,
      default: undefined,
    },
    status: {
      type: String,
      enum: ['Pending', 'Accepted', 'Rejected'],
      default: 'Pending',
      index: true,
    },
    adminRemarks: {
      type: String,
      trim: true,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate nomination by the same user in the same award category
nominationSchema.index({ submittedBy: 1, awardCategory: 1 }, { unique: true });

module.exports = mongoose.model('Nomination', nominationSchema);
