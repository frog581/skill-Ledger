const { ethers } = require('ethers');
const { env } = require('./env');

const CONTRACT_ABI = [
  'event Locked(uint256 tokenId)',
  'function tokenURI(uint256 tokenId) external view returns (string)',
  'function ownerOf(uint256 tokenId) external view returns (address)',
];

function getContract() {
  if (!env.sepoliaRpcUrl || !env.contractAddress) {
    return null;
  }

  const provider = new ethers.JsonRpcProvider(env.sepoliaRpcUrl);
  return new ethers.Contract(env.contractAddress, CONTRACT_ABI, provider);
}

module.exports = { CONTRACT_ABI, getContract };
