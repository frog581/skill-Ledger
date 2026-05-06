import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { useNavigate } from 'react-router-dom';
import SkillCard from './SkillCard';
import { CONTRACT_ADDRESS, SKILL_SBT_ABI, ensureContractConfigured, ensureSepoliaWalletNetwork } from '../config/blockchain';
import { decodeMetadata } from '../utils/metadata';

const SoulDashboard = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('skills');
  const [account, setAccount] = useState(null);
  const [profileData, setProfileData] = useState(null);
  const [error, setError] = useState(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [verifyCertificateId, setVerifyCertificateId] = useState('');
  const [verifyError, setVerifyError] = useState('');

  const connectWallet = async () => {
    setError(null);
    if (window.ethereum) {
      try {
        setIsConnecting(true);
        await ensureSepoliaWalletNetwork();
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
      ensureContractConfigured();
      
      const provider = new ethers.BrowserProvider(window.ethereum);
      const contract = new ethers.Contract(CONTRACT_ADDRESS, SKILL_SBT_ABI, provider);
      
      // Fetch all token IDs owned by the wallet directly from the smart contract
      const tokenIds = await contract.getUserTokens(walletAddress);
      
      const skills = [];
      
      // Iterate through tokens, fetch their URIs, and decode the Base64 JSON metadata
      for (let i = 0; i < tokenIds.length; i++) {
        const uri = await contract.tokenURI(tokenIds[i]);
        
        const metadata = decodeMetadata(uri);
        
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
    const firstCertificateId = profileData?.skills?.[0]?.tokenId;

    if (!firstCertificateId) {
      alert("No certificate ID found to share yet.");
      return;
    }

    const link = `${window.location.origin}/verifier/${firstCertificateId}`;
    navigator.clipboard.writeText(link);
    alert("Certificate verifier link copied to clipboard!");
  };

  const openVerifier = (e) => {
    e.preventDefault();
    const trimmedCertificateId = verifyCertificateId.trim();
    setVerifyError('');

    if (!/^\d+$/.test(trimmedCertificateId)) {
      setVerifyError('Enter a valid numeric certificate ID.');
      return;
    }

    navigate(`/verifier/${trimmedCertificateId}`);
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-white p-4 sm:p-8 md:p-12 pt-32 sm:pt-40 font-sans selection:bg-blue-500/30">
      <div className="max-w-6xl mx-auto space-y-12">
        
        <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 border-b border-cyan-500/10 pb-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-cyan-300/80">User Page</p>
            <h1 className="mt-2 text-4xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-cyan-300 via-blue-400 to-emerald-300">
              Skill Wallet
            </h1>
            <p className="text-neutral-400 mt-2 text-sm sm:text-base">
              View your credentials and open public verification.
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

        <div className="flex justify-center">
          <div className="bg-white/5 p-1.5 rounded-2xl flex gap-2 border border-white/10 backdrop-blur-md">
            <button
              onClick={() => setActiveTab('skills')}
              className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${activeTab === 'skills' ? 'bg-cyan-500/20 text-cyan-100 shadow-lg shadow-cyan-500/10' : 'text-neutral-400 hover:text-white hover:bg-white/5'}`}
            >
              My Skills
            </button>
            <button
              onClick={() => setActiveTab('verifier')}
              className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${activeTab === 'verifier' ? 'bg-emerald-500/20 text-emerald-100 shadow-lg shadow-emerald-500/10' : 'text-neutral-400 hover:text-white hover:bg-white/5'}`}
            >
              Verifier
            </button>
          </div>
        </div>

        {activeTab === 'skills' && account && profileData && (
          <main className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <h2 className="text-2xl font-semibold text-neutral-100">Verified Soulbound Skills</h2>
              <button 
                onClick={copyShareLink}
                className="text-sm px-5 py-2.5 bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 border border-blue-500/30 rounded-full transition-all flex items-center gap-2 group focus:outline-none focus:ring-2 focus:ring-blue-500"
                aria-label="Copy certificate verifier link"
              >
                <svg className="w-4 h-4 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                <span>Copy Certificate Link</span>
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

        {activeTab === 'skills' && !account && (
          <section className="grid grid-cols-1 lg:grid-cols-[1fr_0.9fr] gap-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="border border-cyan-500/10 bg-cyan-500/5 rounded-3xl p-6 sm:p-8">
              <h2 className="text-2xl font-semibold text-neutral-100">Your skill wallet is private until you connect.</h2>
              <p className="mt-3 text-neutral-400">Connect MetaMask to read your soulbound credentials directly from the contract.</p>
            </div>
            <VerifierPanel
              verifyCertificateId={verifyCertificateId}
              setVerifyCertificateId={setVerifyCertificateId}
              verifyError={verifyError}
              openVerifier={openVerifier}
            />
          </section>
        )}

        {activeTab === 'verifier' && (
          <section className="max-w-2xl mx-auto animate-in fade-in zoom-in-95 duration-500">
            <VerifierPanel
              verifyCertificateId={verifyCertificateId}
              setVerifyCertificateId={setVerifyCertificateId}
              verifyError={verifyError}
              openVerifier={openVerifier}
            />
          </section>
        )}
      </div>
    </div>
  );
};

const VerifierPanel = ({ verifyCertificateId, setVerifyCertificateId, verifyError, openVerifier }) => (
  <form onSubmit={openVerifier} className="relative p-[1px] rounded-3xl overflow-hidden group">
    <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/30 via-cyan-500/20 to-blue-500/10 opacity-70"></div>
    <div className="relative bg-neutral-950/95 rounded-3xl p-6 sm:p-8 border border-white/10">
      <div className="flex items-start justify-between gap-4 mb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-emerald-300/80">Public Check</p>
          <h2 className="mt-2 text-2xl font-bold text-white">Verifier Page</h2>
        </div>
        <div className="h-11 w-11 rounded-2xl bg-emerald-500/10 border border-emerald-400/20 flex items-center justify-center text-emerald-300">
          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12.75L11.25 15 15 9.75M12 3l7 4v5c0 5-3.5 8-7 9-3.5-1-7-4-7-9V7l7-4z" />
          </svg>
        </div>
      </div>

      <label className="block text-sm font-medium text-neutral-300 mb-1.5 ml-1">Certificate ID</label>
      <input
        type="text"
        inputMode="numeric"
        pattern="[0-9]*"
        value={verifyCertificateId}
        onChange={(e) => setVerifyCertificateId(e.target.value)}
        placeholder="e.g. 12"
        className="w-full bg-black/50 border border-white/10 rounded-2xl px-4 py-3.5 text-white placeholder-neutral-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all shadow-inner"
      />

      {verifyError && (
        <p className="mt-3 text-sm text-red-300" role="alert">{verifyError}</p>
      )}

      <button
        type="submit"
        className="w-full mt-6 py-3.5 bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-100 border border-emerald-400/30 rounded-2xl font-bold transition-all focus:outline-none focus:ring-2 focus:ring-emerald-500"
      >
        Open Verifier
      </button>
    </div>
  </form>
);

export default SoulDashboard;
