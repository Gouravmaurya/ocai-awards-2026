const crypto = require('crypto');
const Nomination = require('../models/Nomination');

/**
 * Generate a unique human-readable Nomination ID: OCAI-2026-XXXXXX.
 */
async function generateNominationId() {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const suffix = crypto.randomBytes(3).toString('hex').toUpperCase();
    const candidate = `OCAI-2026-${suffix}`;
    const exists = await Nomination.exists({ nominationId: candidate });
    if (!exists) {
      return candidate;
    }
  }
  return `OCAI-2026-${Date.now().toString(36).toUpperCase()}`;
}

module.exports = { generateNominationId };
