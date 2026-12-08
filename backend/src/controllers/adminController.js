const User = require('../models/User');
const AwardCategory = require('../models/AwardCategory');
const Nomination = require('../models/Nomination');
const { getPaginationParams, buildPaginationMeta } = require('../utils/pagination');

/**
 * GET /api/admin/dashboard
 */
async function getDashboardStats(req, res, next) {
  try {
    const [
      totalUsers,
      totalNominations,
      pendingNominations,
      acceptedNominations,
      rejectedNominations,
      totalAwards,
      activeAwards,
    ] = await Promise.all([
      User.countDocuments({ role: 'user' }),
      Nomination.countDocuments(),
      Nomination.countDocuments({ status: 'Pending' }),
      Nomination.countDocuments({ status: 'Accepted' }),
      Nomination.countDocuments({ status: 'Rejected' }),
      AwardCategory.countDocuments(),
      AwardCategory.countDocuments({ isActive: true }),
    ]);

    res.status(200).json({
      success: true,
      data: {
        totalUsers,
        totalNominations,
        pendingNominations,
        acceptedNominations,
        rejectedNominations,
        totalAwards,
        activeAwards,
      },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/admin/nominations
 * Server-side search, filtering, and pagination
 */
async function getAllNominations(req, res, next) {
  try {
    const { search, status, awardCategory, ageGroup } = req.query;
    const { page, limit, skip } = getPaginationParams(req.query, 10);

    const filter = {};
    if (status && ['Pending', 'Accepted', 'Rejected'].includes(status)) {
      filter.status = status;
    }
    if (awardCategory) {
      filter.awardCategory = awardCategory;
    }
    if (ageGroup && ['8-17', '18-25', '26-40', '41+'].includes(ageGroup)) {
      filter.ageGroup = ageGroup;
    }
    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [
        { nominationId: regex },
        { nomineeName: regex },
        { email: regex },
        { mobile: regex },
      ];
    }

    const [nominations, total] = await Promise.all([
      Nomination.find(filter)
        .populate('awardCategory', 'title isActive')
        .populate('submittedBy', 'name email mobile')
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

/**
 * PATCH /api/admin/nominations/:id/status
 */
async function updateNominationStatus(req, res, next) {
  try {
    const { status, adminRemarks } = req.body;

    const nomination = await Nomination.findById(req.params.id);
    if (!nomination) {
      return res.status(404).json({
        success: false,
        message: 'Nomination not found.',
      });
    }

    nomination.status = status;
    if (adminRemarks !== undefined) {
      nomination.adminRemarks = adminRemarks.trim();
    }
    await nomination.save();

    const populated = await nomination.populate([
      { path: 'awardCategory', select: 'title isActive' },
      { path: 'submittedBy', select: 'name email mobile' },
    ]);

    res.status(200).json({
      success: true,
      message: `Nomination status updated to ${status}.`,
      data: populated,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/admin/awards
 */
async function createAward(req, res, next) {
  try {
    const { title, description, eligibilityCriteria, isActive } = req.body;

    const existing = await AwardCategory.findOne({ title: title.trim() });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'An award category with this title already exists.',
      });
    }

    const award = await AwardCategory.create({
      title: title.trim(),
      description: description.trim(),
      eligibilityCriteria: eligibilityCriteria.trim(),
      isActive: isActive !== undefined ? Boolean(isActive) : true,
      createdBy: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: 'Award category created successfully.',
      data: award,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * PATCH /api/admin/awards/:id
 */
async function updateAward(req, res, next) {
  try {
    const { title, description, eligibilityCriteria, isActive } = req.body;

    const award = await AwardCategory.findById(req.params.id);
    if (!award) {
      return res.status(404).json({
        success: false,
        message: 'Award category not found.',
      });
    }

    if (title !== undefined) award.title = title.trim();
    if (description !== undefined) award.description = description.trim();
    if (eligibilityCriteria !== undefined) award.eligibilityCriteria = eligibilityCriteria.trim();
    if (isActive !== undefined) award.isActive = Boolean(isActive);

    await award.save();

    res.status(200).json({
      success: true,
      message: 'Award category updated successfully.',
      data: award,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/admin/users
 */
async function getUsers(req, res, next) {
  try {
    const { search, role } = req.query;
    const { page, limit, skip } = getPaginationParams(req.query, 10);

    const filter = {};
    if (role && ['user', 'admin'].includes(role)) {
      filter.role = role;
    }
    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [{ name: regex }, { email: regex }, { mobile: regex }];
    }

    const [users, total] = await Promise.all([
      User.find(filter).select('-password').sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      User.countDocuments(filter),
    ]);

    const userIds = users.map((u) => u._id);
    const counts = await Nomination.aggregate([
      { $match: { submittedBy: { $in: userIds } } },
      { $group: { _id: '$submittedBy', count: { $sum: 1 } } },
    ]);
    const countMap = new Map(counts.map((c) => [c._id.toString(), c.count]));

    const enrichedUsers = users.map((u) => ({
      ...u,
      nominationCount: countMap.get(u._id.toString()) || 0,
    }));

    res.status(200).json({
      success: true,
      data: enrichedUsers,
      pagination: buildPaginationMeta(total, page, limit),
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/admin/users/:id
 */
async function getUserDetails(req, res, next) {
  try {
    const user = await User.findById(req.params.id).select('-password').lean();
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    const nominations = await Nomination.find({ submittedBy: user._id })
      .populate('awardCategory', 'title isActive')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: {
        user,
        nominations,
      },
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getDashboardStats,
  getAllNominations,
  updateNominationStatus,
  createAward,
  updateAward,
  getUsers,
  getUserDetails,
};
