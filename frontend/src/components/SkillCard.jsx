import React from 'react';

const SkillCard = ({ skill }) => {
  return (
    // 2026 Glassmorphism Trend: Multi-layered background, subtle luminous borders, dynamic glow
    <article className="relative group rounded-3xl p-[1px] overflow-hidden bg-gradient-to-br from-white/20 via-white/5 to-white/0 hover:from-white/40 hover:via-white/10 hover:to-white/5 transition-all duration-700 ease-out focus-within:ring-2 focus-within:ring-blue-500 focus-within:ring-offset-2 focus-within:ring-offset-neutral-950">
      
      {/* Base blur layer representing the glass pane */}
      <div className="absolute inset-0 bg-neutral-900/60 backdrop-blur-3xl z-0 rounded-3xl"></div>
      
      {/* Ambient glow effect that follows hover state */}
      <div className="absolute -inset-24 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none z-0"></div>
      
      {/* Card Content Container */}
      <div className="relative z-10 h-full bg-gradient-to-br from-white/5 to-transparent rounded-3xl p-6 flex flex-col justify-between shadow-[inset_0_1px_0_0_rgba(255,255,255,0.1)]">
        
        <header className="flex justify-between items-start mb-6">
          {/* Icon Container with inner shadow and blur */}
          <div className="p-3.5 bg-white/5 rounded-2xl shadow-[inset_0_2px_4px_rgba(255,255,255,0.1)] backdrop-blur-md group-hover:bg-white/10 transition-colors duration-500" aria-hidden="true">
            <span className="text-3xl drop-shadow-md">{skill.icon || '✦'}</span>
          </div>
          
          {/* Verification Badge Overlay - Critical for SBT identity */}
          {skill.verified && (
            <div 
              className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold rounded-full shadow-[0_0_20px_rgba(16,185,129,0.15)] group-hover:shadow-[0_0_25px_rgba(16,185,129,0.25)] transition-shadow duration-500"
              role="status"
              aria-label="Skill Verified via Soulbound Token"
            >
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
              <span>Verified SBT</span>
            </div>
          )}
        </header>

        <div className="mb-8">
          <h3 className="text-xl font-bold text-neutral-100 tracking-tight mb-2 group-hover:text-white transition-colors">
            {skill.name}
          </h3>
          <p className="text-sm text-neutral-400 leading-relaxed line-clamp-3">
            {skill.description}
          </p>
        </div>
        
        <footer className="mt-auto pt-4 border-t border-white/10 flex justify-between items-center text-xs text-neutral-500 font-medium">
          <div className="flex items-center gap-1.5">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m3-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
            <span>{skill.issuer}</span>
          </div>
          <time dateTime={skill.dateIssued} className="bg-white/5 px-2 py-1 rounded-md">
            {new Date(skill.dateIssued).toLocaleDateString(undefined, { year: 'numeric', month: 'short' })}
          </time>
        </footer>
      </div>
    </article>
  );
};

export default SkillCard;
