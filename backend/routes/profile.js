const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');

// Mongoose Schema for User Profile mapped to Wallet Address
const userProfileSchema = new mongoose.Schema({
  walletAddress: { 
    type: String, 
    required: true, 
    unique: true, 
    lowercase: true,
    trim: true
  },
  name: String,
  skills: [{
    name: String,
    description: String,
    issuer: String,
    dateIssued: Date,
    verified: Boolean,
    sbtContractAddress: String,
    tokenId: String,
    icon: String
  }]
});

// Avoid recompiling schema if route is re-imported
const UserProfile = mongoose.models.UserProfile || mongoose.model('UserProfile', userProfileSchema);

/**
 * @route   GET /api/profile/:walletAddress
 * @desc    Get user profile data and Soulbound Token (SBT) skills by Ethereum wallet address
 * @access  Public
 */
router.get('/:walletAddress', async (req, res) => {
  try {
    const { walletAddress } = req.params;

    // Validate Ethereum address format (0x followed by 40 hex characters)
    const ethAddressRegex = /^0x[a-fA-F0-9]{40}$/;
    if (!ethAddressRegex.test(walletAddress)) {
      return res.status(400).json({ 
        error: 'Invalid wallet address.',
        message: 'Please provide a valid Ethereum wallet address.' 
      });
    }

    // To prevent the query from hanging while MongoDB is not connected, 
    // we bypass the DB query temporarily and force the mock data to return.
    // const profile = await UserProfile.findOne({ walletAddress: walletAddress.toLowerCase() });
    const profile = null;

    if (!profile) {
      // For demonstration/UX purposes, return placeholder data if no real DB entry exists yet
      return res.status(200).json({ 
        message: 'Profile generated with sample data for UI demonstration.',
        walletAddress: walletAddress.toLowerCase(),
        skills: [
          {
            name: "Full-Stack Web3 Development",
            description: "Architected and deployed scalable DApps using React, Node.js, and Ethers.js.",
            issuer: "Ethereum Foundation",
            dateIssued: "2026-03-12T00:00:00.000Z",
            verified: true,
            icon: "⛓️"
          },
          {
            name: "Smart Contract Auditing",
            description: "Conducted rigorous security analyses of EVM-compatible smart contracts, identifying zero-day vulnerabilities.",
            issuer: "CertiK Academy",
            dateIssued: "2025-11-20T00:00:00.000Z",
            verified: true,
            icon: "🛡️"
          },
          {
            name: "Advanced UX Engineering",
            description: "Designed responsive, accessible, and highly interactive user interfaces utilizing modern glassmorphism principles.",
            issuer: "Design DAO",
            dateIssued: "2026-01-05T00:00:00.000Z",
            verified: true,
            icon: "✨"
          }
        ]
      });
    }

    // Return the found profile
    res.json(profile);
  } catch (error) {
    console.error('API Error - Fetching profile:', error);
    res.status(500).json({ 
      error: 'Server error.',
      message: 'An internal server error occurred while retrieving the profile.' 
    });
  }
});

module.exports = router;
