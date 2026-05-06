import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ethers } from 'ethers';
import SkillCard from './SkillCard';
import { CONTRACT_ADDRESS, SEPOLIA_RPC_URL, SKILL_SBT_ABI, ensureContractConfigured, ensureRpcConfigured } from '../config/blockchain';
import { decodeMetadata } from '../utils/metadata';

const VerifierPage = () => {
  const { certificateId } = useParams();
  const [certificate, setCertificate] = useState(null);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchCertificate = async () => {
      try {
        setIsLoading(true);
        setError(null);

        if (!/^\d+$/.test(certificateId || '')) {
          throw new Error('Certificate ID must be a number.');
        }

        ensureContractConfigured();
        ensureRpcConfigured();
        const provider = new ethers.JsonRpcProvider(SEPOLIA_RPC_URL);
        const contract = new ethers.Contract(CONTRACT_ADDRESS, SKILL_SBT_ABI, provider);
        
        const uri = await contract.tokenURI(certificateId);
        const owner = await contract.ownerOf(certificateId);
        const metadata = decodeMetadata(uri);
        
        setCertificate({
          ...metadata,
          tokenId: certificateId,
          owner
        });
      } catch (err) {
        console.error(err);
        setError(`Verification Error: ${err.message || "Failed to verify certificate"}`);
      } finally {
        setIsLoading(false);
      }
    };

    if (certificateId) {
      fetchCertificate();
    }
  }, [certificateId]);

  return (
    <div className="min-h-screen bg-neutral-950 text-white p-4 sm:p-8 md:p-12 pt-32 sm:pt-40 font-sans selection:bg-emerald-500/30">
      <div className="max-w-6xl mx-auto space-y-12">
        <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 border-b border-white/10 pb-6">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-cyan-400">
              Public Verifier
            </h1>
            <p className="text-neutral-400 mt-2 text-sm">
              Cryptographically verified certificate ID:
            </p>
            <div className="mt-2 inline-block bg-white/5 border border-white/10 rounded-lg px-4 py-2 font-mono text-emerald-300 text-sm break-all">
              #{certificateId}
            </div>
            {certificate?.owner && (
              <p className="mt-3 text-xs text-neutral-500 break-all">
                Owner: <span className="font-mono text-neutral-300">{certificate.owner}</span>
              </p>
            )}
          </div>
          
          <Link to="/user" className="px-5 py-2.5 bg-white/10 hover:bg-white/20 border border-white/10 backdrop-blur-md rounded-2xl font-medium transition-all duration-300 flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path></svg>
            Back to User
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
        ) : certificate ? (
          <main className="animate-in fade-in slide-in-from-bottom-4 duration-700">
            <h2 className="text-2xl font-semibold text-neutral-100 mb-8 flex items-center gap-3">
              <div className="bg-emerald-500/20 text-emerald-400 p-2 rounded-lg">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg>
              </div>
              Verified Credentials
            </h2>
            <div className="max-w-md">
              <SkillCard skill={certificate} />
            </div>
          </main>
        ) : (
          <div className="text-center py-20 border border-white/5 rounded-3xl bg-white/5 backdrop-blur-sm">
            <div className="text-6xl mb-4">📭</div>
            <p className="text-neutral-400">No verified certificate found for this ID.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default VerifierPage;
