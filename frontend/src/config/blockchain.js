export const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS || '';
export const SEPOLIA_RPC_URL = import.meta.env.VITE_SEPOLIA_RPC_URL || '';
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';
export const SEPOLIA_CHAIN_ID = '0xaa36a7';

export const SKILL_SBT_ABI = [
  'function issueSkill(address to, string memory uri) external returns (uint256)',
  'function getUserTokens(address user) external view returns (uint256[])',
  'function tokenURI(uint256 tokenId) external view returns (string)',
  'function ownerOf(uint256 tokenId) external view returns (address)',
  'event Locked(uint256 tokenId)',
];

export function ensureContractConfigured() {
  if (!CONTRACT_ADDRESS) {
    throw new Error('Contract address is not configured. Set VITE_CONTRACT_ADDRESS.');
  }
}

export function ensureRpcConfigured() {
  if (!SEPOLIA_RPC_URL) {
    throw new Error('Sepolia RPC URL is not configured. Set VITE_SEPOLIA_RPC_URL.');
  }
}

export async function ensureSepoliaWalletNetwork() {
  ensureRpcConfigured();

  if (!window.ethereum) {
    throw new Error('Please install MetaMask or a compatible Web3 wallet.');
  }

  try {
    await window.ethereum.request({
      method: 'wallet_switchEthereumChain',
      params: [{ chainId: SEPOLIA_CHAIN_ID }],
    });
  } catch (error) {
    if (error.code !== 4902) {
      throw error;
    }

    await window.ethereum.request({
      method: 'wallet_addEthereumChain',
      params: [{
        chainId: SEPOLIA_CHAIN_ID,
        chainName: 'Sepolia Alchemy',
        nativeCurrency: {
          name: 'Sepolia ETH',
          symbol: 'ETH',
          decimals: 18,
        },
        rpcUrls: [SEPOLIA_RPC_URL],
        blockExplorerUrls: ['https://sepolia.etherscan.io'],
      }],
    });
  }
}
