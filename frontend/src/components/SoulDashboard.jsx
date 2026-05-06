import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import SkillCard from './SkillCard';

const CONTRACT_ADDRESS = "0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0";
const CONTRACT_ABI = [
  "function getUserTokens(address user) external view returns (uint256[])",
  "function tokenURI(uint256 tokenId) external view returns (string)"
];

const SoulDashboard = () => {
  const [account, setAccount] = useState(null);
  const [profileData, setProfileData] = useState(null);
  const [error, setError] = useState(null);
  const [isConnecting, setIsConnecting] = useState(false);

  const connectWallet = async () => {
    setError(null);
    if (window.ethereum) {
      try {
        setIsConnecting(true);
        // Ethers v6 syntax for browser provider
        const provider = new ethers.BrowserProvider(window.ethereum);
        const accounts = await provider.send("eth_requestAccounts", []);
        setAccount(accounts[0]);
        await fetchProfile(accounts[0]);
      } catch (err) {
        setError("Failed to connect wallet or user rejected the request.");
      } finally {
        setIsConnecting(false);
      }
    } else {
      setError("Please install MetaMask or a compatible Web3 wallet to use this dashboard.");
    }
  };

  const fetchProfile = async (walletAddress) => {
    try {
      if (!window.ethereum) throw new Error("MetaMask is not installed.");
      
      const provider = new ethers.BrowserProvider(window.ethereum);
      const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, provider);
      
      // Fetch all token IDs owned by the wallet directly from the smart contract
      const tokenIds = await contract.getUserTokens(walletAddress);
      
      const skills = [];
      
      // Iterate through tokens, fetch their URIs, and decode the Base64 JSON metadata
      for (let i = 0; i < tokenIds.length; i++) {
        const uri = await contract.tokenURI(tokenIds[i]);
        
        // The URI is stored as "data:application/json;base64,ey..."
        const base64Data = uri.split(',')[1];
        
        // Decode the base64 string to JSON text
        const jsonString = decodeURIComponent(escape(atob(base64Data)));
        const metadata = JSON.parse(jsonString);
        
        // Add the tokenId for reference
        metadata.tokenId = tokenIds[i].toString();
        
        skills.push(metadata);
      }
      
      setProfileData({ skills });
    } catch (err) {
      console.error(err);
      setError("Failed to fetch skills directly from the blockchain.");
    }
  };

  const disconnectWallet = () => {
    setAccount(null);
    setProfileData(null);
  };

  const copyShareLink = () => {
    const link = `${window.location.origin}/verifier/${account}`;
    navigator.clipboard.writeText(link);
    alert("Shareable Verifier Link copied to clipboard!");
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-white p-4 sm:p-8 md:p-12 pt-32 sm:pt-40 font-sans selection:bg-blue-500/30">
      <div className="max-w-6xl mx-auto space-y-12">
        
        {/* Header Section */}
        <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
          <div>
            <h1 className="text-4xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-emerald-400">
              Soul Dashboard
            </h1>
            <p className="text-neutral-400 mt-2 text-sm sm:text-base">
              Decentralized Skill Verification Ledger
            </p>
          </div>
          
          {!account ? (
            <button 
              onClick={connectWallet}
              disabled={isConnecting}
              className="px-6 py-3 bg-white/10 hover:bg-white/20 border border-white/10 backdrop-blur-md rounded-2xl font-medium transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-neutral-950 disabled:opacity-50"
              aria-label="Connect MetaMask Wallet"
            >
              {isConnecting ? 'Connecting...' : 'Connect Wallet'}
            </button>
          ) : (
            <div className="flex items-center gap-4">
              <div className="flex flex-col items-start sm:items-end p-3 sm:p-4 bg-white/5 border border-white/10 rounded-2xl backdrop-blur-sm">
                <span className="text-xs text-neutral-400 uppercase tracking-wider font-semibold">Connected Wallet</span>
                <div className="flex items-center gap-3 mt-1">
                  <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                  <span className="font-mono text-sm">
                    {account.substring(0, 6)}...{account.substring(account.length - 4)}
                  </span>
                </div>
              </div>
              <button 
                onClick={disconnectWallet}
                className="px-4 py-2 bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-400 rounded-xl font-medium text-sm transition-all duration-300"
              >
                Disconnect
              </button>
            </div>
          )}
        </header>

        {/* Error State */}
        {error && (
          <div className="bg-red-500/10 border border-red-500/50 text-red-200 p-4 rounded-2xl backdrop-blur-md flex items-center gap-3" role="alert">
            <svg className="w-5 h-5 text-red-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-sm">{error}</p>
          </div>
        )}

        {/* Dashboard Content */}
        {account && profileData && (
          <main className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <h2 className="text-2xl font-semibold text-neutral-100">Verified Soulbound Skills</h2>
              <button 
                onClick={copyShareLink}
                className="text-sm px-5 py-2.5 bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 border border-blue-500/30 rounded-full transition-all flex items-center gap-2 group focus:outline-none focus:ring-2 focus:ring-blue-500"
                aria-label="Copy Shareable Verifier Link"
              >
                <svg className="w-4 h-4 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                <span>Share Verifier Link</span>
              </button>
            </div>
            
            {profileData.skills?.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {profileData.skills.map((skill, index) => (
                  <SkillCard key={index} skill={skill} />
                ))}
              </div>
            ) : (
              <div className="text-center py-20 border border-white/5 rounded-3xl bg-white/5 backdrop-blur-sm">
                <p className="text-neutral-400">No verified skills found for this wallet yet.</p>
              </div>
            )}
          </main>
        )}
      </div>
    </div>
  );
};

export default SoulDashboard;
