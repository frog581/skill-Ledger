const express = require('express');
const Credential = require('../models/Credential');
const UserProfile = require('../models/UserProfile');
const { asyncHandler } = require('../middleware/asyncHandler');

const router = express.Router();
const ethAddressRegex = /^0x[a-fA-F0-9]{40}$/;

router.get('/:walletAddress', asyncHandler(async (req, res) => {
  const { walletAddress } = req.params;

  if (!ethAddressRegex.test(walletAddress)) {
    return res.status(400).json({
      error: 'Invalid wallet address.',
      message: 'Please provide a valid Ethereum wallet address.',
    });
  }

  const normalizedAddress = walletAddress.toLowerCase();
  const [profile, skills] = await Promise.all([
    UserProfile.findOne({ walletAddress: normalizedAddress }).lean(),
    Credential.find({ owner: normalizedAddress }).sort({ dateIssued: -1, createdAt: -1 }).lean(),
  ]);

  res.json({
    walletAddress: normalizedAddress,
    profile: profile || null,
    skills,
  });
}));

module.exports = router;
