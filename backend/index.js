const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const profileRoutes = require('./routes/profile');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/profile', profileRoutes);

// --- BLOCKCHAIN INDEXER ---
// In a real app, we'd save this to MongoDB. Here we use an in-memory cache to prove the concept.
const ethers = require('ethers');
const globalSkillsFeed = [];

// Connect to local Hardhat node
const provider = new ethers.JsonRpcProvider('http://127.0.0.1:8545');
const CONTRACT_ADDRESS = "0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0";
const CONTRACT_ABI = [
  "event Locked(uint256 tokenId)",
  "function tokenURI(uint256 tokenId) external view returns (string)",
  "function ownerOf(uint256 tokenId) external view returns (address)"
];

const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, provider);

// Setup event listener
console.log("Setting up blockchain indexer...");
contract.on("Locked", async (tokenId, event) => {
  try {
    const uri = await contract.tokenURI(tokenId);
    const owner = await contract.ownerOf(tokenId);
    
    const base64Data = uri.split(',')[1];
    const jsonString = Buffer.from(base64Data, 'base64').toString('utf8');
    const metadata = JSON.parse(jsonString);
    
    const newSkill = {
      tokenId: tokenId.toString(),
      owner,
      ...metadata
    };
    
    globalSkillsFeed.unshift(newSkill);
    console.log(`[Indexer] Synced new skill for ${owner}: ${metadata.name}`);
  } catch (err) {
    console.error("[Indexer] Error syncing token", err);
  }
});

// Endpoint to retrieve the live feed
app.get('/api/feed', (req, res) => {
  res.json(globalSkillsFeed);
});
// -------------------------

console.log('MongoDB connection is mocked/skipped for this local environment.');

app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});
