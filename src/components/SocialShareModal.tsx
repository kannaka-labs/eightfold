import React, { useState } from 'react';
import { Share2, Copy, Check, Star, X, BookOpen } from 'lucide-react';

// lucide-react 1.x has no brand icons, so the two marks are drawn here.
const XMark: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
    <path d="M18.9 2H22l-6.8 7.8L23 22h-6.2l-4.8-6.3L6.4 22H3.3l7.3-8.3L1 2h6.3l4.4 5.8L18.9 2Zm-1.1 18h1.7L6.3 3.9H4.5L17.8 20Z" />
  </svg>
);
const InMark: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
    <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4v11H3v-11Zm6.5 0h3.8v1.5h.06c.53-1 1.83-2.05 3.77-2.05 4.03 0 4.77 2.65 4.77 6.1v5.45h-4v-4.83c0-1.15-.02-2.63-1.6-2.63-1.6 0-1.85 1.25-1.85 2.55v4.91h-4v-11Z" />
  </svg>
);

interface SocialShareModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SocialShareModal: React.FC<SocialShareModalProps> = ({ isOpen, onClose }) => {
  const [copied, setCopied] = useState<boolean>(false);
  const [citeCopied, setCiteCopied] = useState<boolean>(false);

  if (!isOpen) return null;

  const pageUrl = 'https://eightfold.spacechild.love';
  const shareTitle = 'The Eightfold — An eight-armed spacecraft built like an octopus. One voyage, five languages (Qiskit, Rust, Solidity, KHDL, Rattle).';
  const tweetText = encodeURIComponent(`${shareTitle}\n\nExplore the polyglot cybernetic architecture: ${pageUrl}\n#QuantumComputing #RustLang #Solidity #Robotics`);
  const linkedInUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(pageUrl)}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(pageUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleCopyCitation = () => {
    const bibtex = `@software{eightfold2026,
  author = {The Eightfold crew},
  title = {The Eightfold: An Autonomous Deep-Space Cephalopod Vessel},
  year = {2026},
  url = {https://github.com/kannaka-labs/eightfold}
}`;
    navigator.clipboard.writeText(bibtex);
    setCiteCopied(true);
    setTimeout(() => setCiteCopied(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ocean-950/80 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-lg rounded-2xl border border-cyan-500/30 bg-ocean-900/95 p-6 shadow-2xl text-slate-100">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-ocean-800 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-2.5 mb-2">
          <div className="w-8 h-8 rounded-lg bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-300">
            <Share2 className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-lg font-bold">Share The Eightfold</h3>
            <p className="text-xs text-slate-400">Spread the word about bio-cybernetic space exploration</p>
          </div>
        </div>

        {/* Share Buttons */}
        <div className="grid grid-cols-2 gap-2.5 mt-5">
          <a
            href={`https://x.com/intent/post?text=${tweetText}`}
            target="_blank"
            rel="noopener noreferrer"
            className="p-3 rounded-xl bg-ocean-950 border border-ocean-800 hover:border-cyan-400/50 flex items-center gap-2.5 text-xs font-mono text-slate-200 transition-all group"
          >
            <div className="w-7 h-7 rounded-lg bg-cyan-500/10 flex items-center justify-center text-cyan-400 group-hover:scale-105 transition-transform">
              <XMark className="w-3.5 h-3.5" />
            </div>
            <span>Post to X</span>
          </a>

          <a
            href={linkedInUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="p-3 rounded-xl bg-ocean-950 border border-ocean-800 hover:border-purple-400/50 flex items-center gap-2.5 text-xs font-mono text-slate-200 transition-all group"
          >
            <div className="w-7 h-7 rounded-lg bg-purple-500/10 flex items-center justify-center text-purple-400 group-hover:scale-105 transition-transform">
              <InMark className="w-3.5 h-3.5" />
            </div>
            <span>Share on LinkedIn</span>
          </a>
        </div>

        {/* Copy Link Input */}
        <div className="mt-4 p-2.5 rounded-xl bg-ocean-950 border border-ocean-800 flex items-center justify-between gap-2 text-xs font-mono">
          <span className="text-slate-400 truncate pl-1">{pageUrl}</span>
          <button
            onClick={handleCopy}
            className="px-3 py-1.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/40 flex items-center gap-1.5 transition-all flex-shrink-0"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-teal-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy URL'}</span>
          </button>
        </div>

        {/* GitHub Star & Citation section */}
        <div className="mt-5 pt-4 border-t border-ocean-800/80 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-slate-400">Open-Source Repository</span>
            <a
              href="https://github.com/kannaka-labs/eightfold"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-300 text-xs font-mono transition-all"
            >
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              <span>Star on GitHub</span>
            </a>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-slate-400">Academic BibTeX Citation</span>
            <button
              onClick={handleCopyCitation}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-ocean-800 hover:bg-ocean-700 text-slate-300 text-xs font-mono transition-all"
            >
              {citeCopied ? <Check className="w-3.5 h-3.5 text-teal-400" /> : <BookOpen className="w-3.5 h-3.5" />}
              <span>{citeCopied ? 'BibTeX Copied' : 'Copy BibTeX'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};