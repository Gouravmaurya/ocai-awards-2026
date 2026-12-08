const AwardCategory = require('../models/AwardCategory');
const Nomination = require('../models/Nomination');
const { generateNominationId } = require('../utils/generateNominationId');
const { getPaginationParams, buildPaginationMeta } = require('../utils/pagination');

/**
 * POST /api/nominations
 * Business Rules:
 * 1. Award category must exist and be active.
 * 2. Registered user can nominate in a maximum of 2 distinct award categories.
 * 3. Duplicate nominations must be prevented (same user+category or same nominee email+category).
 * 4. Parent/legal guardian information is mandatory when ageGroup === '8-17'.
 * 5. Auto-generate a unique Nomination ID.
 */
async function submitNomination(req, res, next) {
  try {
    const {
      awardCategory,
      nominateFor,
      nomineeName,
      ageGroup,
      mobile,
      email,
      socialMediaUrl,
      biography,
      guardian,
    } = req.body;

    // 1. Verify award category exists and is active
    const category = await AwardCategory.findById(awardCategory);
    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Selected award category not found.',
      });
    }
    if (!category.isActive) {
      return res.status(400).json({
        success: false,
        message: 'This award category is currently inactive and not accepting nominations.',
      });
    }

    // 2. Check duplicate nomination by this user in the same category
    const userDuplicate = await Nomination.findOne({
      submittedBy: req.user._id,
      awardCategory,
    });
    if (userDuplicate) {
      return res.status(409).json({
        success: false,
        message: 'Duplicate nomination: you have already submitted a nomination in this award category.',
      });
    }

    // 3. Enforce maximum of 2 distinct award categories per registered user
    const distinctCategories = await Nomination.distinct('awardCategory', {
      submittedBy: req.user._id,
    });
    if (distinctCategories.length >= 2) {
      return res.status(400).json({
        success: false,
        message: 'Nomination limit reached: a registered user can nominate in a maximum of two distinct award categories.',
      });
    }

    // 4. Prevent duplicate nominee email within the same award category
    const nomineeDuplicate = await Nomination.findOne({
      awardCategory,
      email: email.toLowerCase().trim(),
    });
    if (nomineeDuplicate) {
      return res.status(409).json({
        success: false,
        message: 'Duplicate nomination: this nominee email has already been nominated for this award category.',
      });
    }

    // 5. Require guardian info when ageGroup is 8-17
    let sanitizedGuardian;
    if (ageGroup === '8-17') {
      if (
        !guardian ||
        !guardian.name?.trim() ||
        !guardian.relationship?.trim() ||
        !guardian.mobile?.trim() ||
        !guardian.email?.trim()
      ) {
        return res.status(400).json({
          success: false,
          message: 'Parent or legal guardian information (name, relationship, mobile, email) is required for nominees aged 8–17.',
        });
      }
      sanitizedGuardian = {
        name: guardian.name.trim(),
        relationship: guardian.relationship.trim(),
        mobile: guardian.mobile.trim(),
        email: guardian.email.trim().toLowerCase(),
      };
    }

    const nominationId = await generateNominationId();

    const nomination = await Nomination.create({
      nominationId,
      submittedBy: req.user._id,
      awardCategory,
      nominateFor,
      nomineeName,
      ageGroup,
      mobile,
      email,
      socialMediaUrl,
      biography,
      guardian: sanitizedGuardian,
    });

    const populated = await nomination.populate('awardCategory', 'title description eligibilityCriteria');

    res.status(201).json({
      success: true,
      message: 'Nomination submitted successfully.',
      data: populated,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/nominations/me
 * Supports ?status=, ?search=, ?page=, ?limit=
 */
async function getMyNominations(req, res, next) {
  try {
    const { status, search } = req.query;
    const { page, limit, skip } = getPaginationParams(req.query, 10);

    const filter = { submittedBy: req.user._id };
    if (status && ['Pending', 'Accepted', 'Rejected'].includes(status)) {
      filter.status = status;
    }
    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [
        { nominationId: regex },
        { nomineeName: regex },
        { email: regex },
      ];
    }

    const [nominations, total] = await Promise.all([
      Nomination.find(filter)
        .populate('awardCategory', 'title description eligibilityCriteria isActive')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Nomination.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      data: nominations,
      pagination: buildPaginationMeta(total, page, limit),
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { submitNomination, getMyNominations };
