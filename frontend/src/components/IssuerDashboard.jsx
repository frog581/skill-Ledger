import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import SkillCard from './SkillCard';
import { CONTRACT_ADDRESS, SEPOLIA_RPC_URL, SKILL_SBT_ABI, ensureContractConfigured, ensureRpcConfigured, ensureSepoliaWalletNetwork } from '../config/blockchain';
import { decodeMetadata, encodeMetadata } from '../utils/metadata';

const IssuerDashboard = () => {
  const [activeTab, setActiveTab] = useState('mint'); // 'mint' or 'history'
  
  const [account, setAccount] = useState(null);
  const [issuerAccountName, setIssuerAccountName] = useState('');
  const [isConnecting, setIsConnecting] = useState(false);

  const [formData, setFormData] = useState({
    recipientAddress: '',
    skillName: '',
    description: '',
    issuerName: '',
    icon: '✨'
  });
  
  const [status, setStatus] = useState({ type: '', message: '' });
  const [isMinting, setIsMinting] = useState(false);
  
  const [issuedHistory, setIssuedHistory] = useState([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);

  const getMintErrorMessage = (error) => {
    const message = error?.shortMessage || error?.reason || error?.message || '';
    const nestedMessage = error?.error?.message || error?.info?.error?.message || '';
    const fullMessage = `${message} ${nestedMessage}`.toLowerCase();

    if (fullMessage.includes('too many errors') || fullMessage.includes('rate') || fullMessage.includes('eth_blocknumber')) {
      return 'MetaMask Sepolia RPC is failing or rate-limited. Update the Sepolia RPC URL inside MetaMask to your Alchemy endpoint, then retry.';
    }

    if (fullMessage.includes('user rejected')) {
      return 'Transaction was rejected in MetaMask.';
    }

    return error.reason || error.shortMessage || error.message || 'Failed to mint token. Are you the authorized issuer?';
  };

  const connectWallet = async () => {
    setStatus({ type: '', message: '' });
    if (window.ethereum) {
      try {
        setIsConnecting(true);
        await ensureSepoliaWalletNetwork();
        const provider = new ethers.BrowserProvider(window.ethereum);
        const accounts = await provider.send("eth_requestAccounts", []);
        setAccount(accounts[0]);
      } catch (err) {
        setStatus({ type: 'error', message: 'Failed to connect wallet.' });
      } finally {
        setIsConnecting(false);
      }
    } else {
      setStatus({ type: 'error', message: 'Please install MetaMask.' });
    }
  };

  const disconnectWallet = () => {
    setAccount(null);
    setIssuedHistory([]);
    setActiveTab('mint');
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const mintSkill = async (e) => {
    e.preventDefault();
    setStatus({ type: '', message: '' });

    if (!account) {
      setStatus({ type: 'error', message: 'Please connect your Issuer Wallet first.' });
      return;
    }

    try {
      setIsMinting(true);
      ensureContractConfigured();
      await ensureSepoliaWalletNetwork();
      
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const contract = new ethers.Contract(CONTRACT_ADDRESS, SKILL_SBT_ABI, signer);

      const metadata = {
        name: formData.skillName,
        description: formData.description,
        issuer: formData.issuerName,
        issuerWallet: account,
        icon: formData.icon,
        dateIssued: new Date().toISOString(),
        verified: true
      };
      
      const tokenUri = encodeMetadata(metadata);

      setStatus({ type: 'info', message: 'Prompting MetaMask for approval...' });
      const tx = await contract.issueSkill(formData.recipientAddress, tokenUri);
      
      setStatus({ type: 'info', message: 'Transaction submitted. Waiting for blockchain confirmation...' });
      await tx.wait();
      
      setStatus({ type: 'success', message: 'Soulbound Token successfully minted!' });
      setIssuerAccountName(formData.issuerName);
      localStorage.setItem(`issuerName:${account.toLowerCase()}`, formData.issuerName);
      
      setFormData({
        recipientAddress: '',
        skillName: '',
        description: '',
        issuerName: formData.issuerName,
        icon: '✨'
      });
    } catch (error) {
      console.error(error);
      setStatus({ 
        type: 'error', 
        message: getMintErrorMessage(error)
      });
    } finally {
      setIsMinting(false);
    }
  };

  const fetchIssuedHistory = async () => {
    try {
      setIsLoadingHistory(true);
      
      ensureContractConfigured();
      ensureRpcConfigured();
      const provider = new ethers.JsonRpcProvider(SEPOLIA_RPC_URL);
      const contract = new ethers.Contract(CONTRACT_ADDRESS, SKILL_SBT_ABI, provider);
      
      const filter = contract.filters.Locked();
      const events = await contract.queryFilter(filter);
      
      const skills = [];
      for (const event of events) {
        const tokenId = event.args[0];
        const uri = await contract.tokenURI(tokenId);
        const owner = await contract.ownerOf(tokenId);
        
        const metadata = decodeMetadata(uri);
        
        skills.unshift({
          tokenId: tokenId.toString(),
          owner,
          ...metadata
        });
      }
      
      setIssuedHistory(skills);
    } catch (err) {
      console.error(err);
      setStatus({ type: 'error', message: 'Failed to fetch history from the blockchain.' });
    } finally {
      setIsLoadingHistory(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'history' && account) {
      fetchIssuedHistory();
    }
  }, [activeTab, account]);

  useEffect(() => {
    if (!account) {
      setIssuerAccountName('');
      return;
    }

    const savedName = localStorage.getItem(`issuerName:${account.toLowerCase()}`) || '';
    setIssuerAccountName(savedName);
    if (savedName) {
      setFormData((current) => current.issuerName ? current : { ...current, issuerName: savedName });
    }
  }, [account]);

  const displayedIssuerName = formData.issuerName.trim() || issuerAccountName;

  return (
    <div className="min-h-screen bg-neutral-950 text-white p-4 sm:p-8 md:p-12 pt-32 sm:pt-40 font-sans selection:bg-purple-500/30">
      <div className="max-w-6xl mx-auto">
        <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 mb-10 border-b border-white/10 pb-6 animate-in fade-in slide-in-from-top-4 duration-700">
          <div className="text-left">
            <h1 className="text-4xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-500 drop-shadow-sm">
              Issuer Portal
            </h1>
            <p className="text-neutral-400 mt-2 font-medium">Manage and Issue Soulbound Certificates</p>
          </div>

          {!account ? (
            <button 
              onClick={connectWallet}
              disabled={isConnecting}
              className="px-6 py-3 bg-white/10 hover:bg-white/20 border border-white/10 backdrop-blur-md rounded-2xl font-medium transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:ring-offset-neutral-950 disabled:opacity-50"
            >
              {isConnecting ? 'Connecting...' : 'Connect Wallet'}
            </button>
          ) : (
            <div className="flex items-center gap-4">
              <div className="flex flex-col items-start sm:items-end p-3 sm:p-4 bg-white/5 border border-white/10 rounded-2xl backdrop-blur-sm">
                <span className="text-xs text-neutral-400 uppercase tracking-wider font-semibold">Issuer</span>
                <span className="mt-1 text-sm font-semibold text-purple-100">
                  {displayedIssuerName || 'Name not set'}
                </span>
                <div className="flex items-center gap-3 mt-1">
                  <div className="w-2 h-2 rounded-full bg-purple-500 animate-pulse"></div>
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
        
        {/* Tabs */}
        <div className="flex justify-center mb-10 animate-in fade-in slide-in-from-bottom-2 duration-700">
          <div className="bg-white/5 p-1.5 rounded-2xl flex gap-2 border border-white/10 backdrop-blur-md">
            <button 
              onClick={() => setActiveTab('mint')}
              className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${activeTab === 'mint' ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg shadow-purple-500/25' : 'text-neutral-400 hover:text-white hover:bg-white/5'}`}
            >
              Issue New Skill
            </button>
            <button 
              onClick={() => setActiveTab('history')}
              className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${activeTab === 'history' ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg shadow-purple-500/25' : 'text-neutral-400 hover:text-white hover:bg-white/5'}`}
            >
              Issued Certificates
            </button>
          </div>
        </div>

        {activeTab === 'mint' ? (
          <div className="max-w-2xl mx-auto">
            <form onSubmit={mintSkill} className="relative p-[1px] rounded-3xl overflow-hidden group animate-in fade-in zoom-in-95 duration-500">
              <div className="absolute inset-0 bg-neutral-900/60 backdrop-blur-3xl z-0 rounded-3xl"></div>
              <div className="absolute -inset-24 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-full blur-3xl opacity-50 group-focus-within:opacity-100 transition-opacity duration-700 z-0 pointer-events-none"></div>

              <div className="relative z-10 bg-gradient-to-br from-white/5 to-transparent rounded-3xl p-6 sm:p-8 shadow-2xl backdrop-blur-sm border border-white/10 space-y-6">
                
                {status.message && (
                  <div className={`p-4 rounded-xl backdrop-blur-md border flex items-center gap-3 transition-all ${
                    status.type === 'error' ? 'bg-red-500/10 border-red-500/50 text-red-200' :
                    status.type === 'success' ? 'bg-green-500/10 border-green-500/50 text-green-200' :
                    'bg-blue-500/10 border-blue-500/50 text-blue-200'
                  }`} role="alert">
                    <p className="text-sm font-medium">{status.message}</p>
                  </div>
                )}

                <div className="space-y-5">
                  <div>
                    <label className="block text-sm font-medium text-neutral-300 mb-1.5 ml-1">Recipient Wallet Address</label>
                    <input 
                      type="text" 
                      name="recipientAddress"
                      required
                      placeholder="0x..."
                      pattern="^0x[a-fA-F0-9]{40}$"
                      title="Valid Ethereum Address"
                      value={formData.recipientAddress}
                      onChange={handleInputChange}
                      className="w-full bg-black/50 border border-white/10 rounded-2xl px-4 py-3.5 text-white placeholder-neutral-600 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 transition-all shadow-inner"
                      disabled={!account}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-sm font-medium text-neutral-300 mb-1.5 ml-1">Skill Name</label>
                      <input 
                        type="text" 
                        name="skillName"
                        required
                        placeholder="e.g. Solidity Advanced"
                        value={formData.skillName}
                        onChange={handleInputChange}
                        className="w-full bg-black/50 border border-white/10 rounded-2xl px-4 py-3.5 text-white placeholder-neutral-600 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 transition-all shadow-inner"
                        disabled={!account}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-neutral-300 mb-1.5 ml-1">Issuer Name</label>
                      <input 
                        type="text" 
                        name="issuerName"
                        required
                        placeholder="e.g. Ethereum Foundation"
                        value={formData.issuerName}
                        onChange={handleInputChange}
                        className="w-full bg-black/50 border border-white/10 rounded-2xl px-4 py-3.5 text-white placeholder-neutral-600 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 transition-all shadow-inner"
                        disabled={!account}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-neutral-300 mb-1.5 ml-1">Description</label>
                    <textarea 
                      name="description"
                      required
                      rows="3"
                      placeholder="Describe the verified skill..."
                      value={formData.description}
                      onChange={handleInputChange}
                      className="w-full bg-black/50 border border-white/10 rounded-2xl px-4 py-3.5 text-white placeholder-neutral-600 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 transition-all resize-none shadow-inner"
                      disabled={!account}
                    ></textarea>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-neutral-300 mb-1.5 ml-1">Icon (Emoji)</label>
                    <input 
                      type="text" 
                      name="icon"
                      maxLength="2"
                      required
                      value={formData.icon}
                      onChange={handleInputChange}
                      className="w-20 bg-black/50 border border-white/10 rounded-2xl px-4 py-3.5 text-center text-2xl text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 transition-all shadow-inner"
                      disabled={!account}
                    />
                  </div>
                </div>

                <button 
                  type="submit" 
                  disabled={isMinting || !account}
                  className="w-full py-4 mt-6 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white rounded-2xl font-bold text-lg shadow-[0_0_20px_rgba(168,85,247,0.3)] hover:shadow-[0_0_30px_rgba(168,85,247,0.5)] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-pink-500 focus:ring-offset-2 focus:ring-offset-neutral-900"
                >
                  {isMinting ? 'Minting Soulbound Token...' : 'Mint & Issue SBT'}
                </button>
              </div>
            </form>
          </div>
        ) : (
          <div className="animate-in fade-in zoom-in-95 duration-500">
            {!account ? (
              <div className="text-center py-20 border border-white/5 rounded-3xl bg-white/5 backdrop-blur-sm">
                <div className="text-6xl mb-4">🔒</div>
                <p className="text-neutral-400">Please connect your wallet to view issued certificates.</p>
              </div>
            ) : isLoadingHistory ? (
              <div className="text-center py-20">
                <div className="w-12 h-12 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin mx-auto mb-4"></div>
                <p className="text-neutral-400">Fetching issued certificates from the blockchain...</p>
              </div>
            ) : issuedHistory.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {issuedHistory.map((skill, index) => (
                  <div key={index} className="relative">
                    <SkillCard skill={skill} />
                    <div className="absolute top-4 left-4 bg-black/60 backdrop-blur-md px-3 py-1 rounded-full border border-white/10 text-xs font-mono text-purple-300 z-20 shadow-lg">
                      #{skill.tokenId} to {skill.owner.substring(0, 6)}...{skill.owner.substring(skill.owner.length - 4)}
                    </div>
                    <div className="absolute top-14 left-4 bg-black/60 backdrop-blur-md px-3 py-1 rounded-full border border-white/10 text-xs text-purple-100 z-20 shadow-lg">
                      Issuer: {skill.issuer || 'Unknown'}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-20 border border-white/5 rounded-3xl bg-white/5 backdrop-blur-sm">
                <div className="text-5xl mb-4">📜</div>
                <p className="text-neutral-400">No certificates issued yet.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default IssuerDashboard;
