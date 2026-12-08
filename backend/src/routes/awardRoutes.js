const express = require('express');
const { getAwards } = require('../controllers/awardController');

const router = express.Router();

router.get('/', getAwards);

module.exports = router;
