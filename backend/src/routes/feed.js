const express = require('express');
const Credential = require('../models/Credential');
const { asyncHandler } = require('../middleware/asyncHandler');

const router = express.Router();

router.get('/', asyncHandler(async (req, res) => {
  const limit = Math.min(Number(req.query.limit || 50), 100);
  const credentials = await Credential.find({})
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean();

  res.json(credentials);
}));

module.exports = router;
