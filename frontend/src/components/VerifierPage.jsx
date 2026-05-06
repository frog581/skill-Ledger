import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ethers } from 'ethers';
import SkillCard from './SkillCard';

const CONTRACT_ADDRESS = "0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0";
const CONTRACT_ABI = [
  "function getUserTokens(address user) external view returns (uint256[])",
  "function tokenURI(uint256 tokenId) external view returns (string)"
];

const VerifierPage = () => {
  const { address } = useParams();
  const [profileData, setProfileData] = useState(null);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchPublicProfile = async () => {
      try {
        setIsLoading(true);
        // Use a default JSON RPC provider to localhost so we DON'T need MetaMask!
        // This is what makes the page "publicly viewable".
        const rpcUrl = window.location.origin + "/rpc";
        const provider = new ethers.JsonRpcProvider(rpcUrl);
        const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, provider);
        
        const tokenIds = await contract.getUserTokens(address);
        
        const skills = [];
        for (let i = 0; i < tokenIds.length; i++) {
          const uri = await contract.tokenURI(tokenIds[i]);
          const base64Data = uri.split(',')[1];
          const jsonString = decodeURIComponent(escape(atob(base64Data)));
          const metadata = JSON.parse(jsonString);
          metadata.tokenId = tokenIds[i].toString();
          skills.push(metadata);
        }
        
        setProfileData({ skills });
      } catch (err) {
        console.error(err);
        // Display the actual technical error to the user for debugging
        setError(`Network Error: ${err.message || "Failed to verify skills"}`);
      } finally {
        setIsLoading(false);
      }
    };

    if (address) {
      fetchPublicProfile();
    }
  }, [address]);

  return (
    <div className="min-h-screen bg-neutral-950 text-white p-4 sm:p-8 md:p-12 pt-32 sm:pt-40 font-sans selection:bg-emerald-500/30">
      <div className="max-w-6xl mx-auto space-y-12">
        <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 border-b border-white/10 pb-6">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-cyan-400">
              Public Verifier
            </h1>
            <p className="text-neutral-400 mt-2 text-sm">
              Cryptographically verified skill ledger for:
            </p>
            <div className="mt-2 inline-block bg-white/5 border border-white/10 rounded-lg px-4 py-2 font-mono text-emerald-300 text-sm break-all">
              {address}
            </div>
          </div>
          
          <Link to="/" className="px-5 py-2.5 bg-white/10 hover:bg-white/20 border border-white/10 backdrop-blur-md rounded-2xl font-medium transition-all duration-300 flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path></svg>
            Back to App
          </Link>
        </header>

        {isLoading ? (
          <div className="text-center py-20 animate-pulse">
            <div className="w-12 h-12 border-4 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-neutral-400 font-medium tracking-wide">Querying Blockchain State...</p>
          </div>
        ) : error ? (
          <div className="bg-red-500/10 border border-red-500/50 text-red-200 p-4 rounded-2xl backdrop-blur-md" role="alert">
            <p>{error}</p>
          </div>
        ) : profileData?.skills?.length > 0 ? (
          <main className="animate-in fade-in slide-in-from-bottom-4 duration-700">
            <h2 className="text-2xl font-semibold text-neutral-100 mb-8 flex items-center gap-3">
              <div className="bg-emerald-500/20 text-emerald-400 p-2 rounded-lg">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg>
              </div>
              Verified Credentials
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {profileData.skills.map((skill, index) => (
                <SkillCard key={index} skill={skill} />
              ))}
            </div>
          </main>
        ) : (
          <div className="text-center py-20 border border-white/5 rounded-3xl bg-white/5 backdrop-blur-sm">
            <div className="text-6xl mb-4">📭</div>
            <p className="text-neutral-400">No verified skills found for this address.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default VerifierPage;
