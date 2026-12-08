const AwardCategory = require('../models/AwardCategory');
const { getPaginationParams, buildPaginationMeta } = require('../utils/pagination');

/**
 * GET /api/awards
 * Supports ?search=, ?isActive=true|false|all, ?page=, ?limit=
 */
async function getAwards(req, res, next) {
  try {
    const { search, isActive } = req.query;
    const { page, limit, skip } = getPaginationParams(req.query, 12);

    const filter = {};
    if (isActive === 'true') {
      filter.isActive = true;
    } else if (isActive === 'false') {
      filter.isActive = false;
    } else if (isActive !== 'all') {
      // Default to active categories for public listing
      filter.isActive = true;
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [
        { title: regex },
        { description: regex },
        { eligibilityCriteria: regex },
      ];
    }

    const [awards, total] = await Promise.all([
      AwardCategory.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      AwardCategory.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      data: awards,
      pagination: buildPaginationMeta(total, page, limit),
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { getAwards };
