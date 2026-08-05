import React from 'react';
import { StudioMode } from '../types';
import { Volume2, Video, Film, History, Sparkles } from 'lucide-react';

interface NavbarProps {
  currentMode: StudioMode;
  onSelectMode: (mode: StudioMode) => void;
  savedItemCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({ currentMode, onSelectMode, savedItemCount }) => {
  return (
    <header className="sticky top-0 z-40 bg-slate-900/90 backdrop-blur-md border-b border-slate-800 text-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand logo */}
        <div className="flex items-center space-x-3 cursor-pointer" onClick={() => onSelectMode('tts')}>
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-500 p-0.5 shadow-lg shadow-indigo-500/20">
            <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-indigo-400" />
            </div>
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-bold text-lg bg-gradient-to-r from-white via-slate-200 to-indigo-300 bg-clip-text text-transparent tracking-tight">
                ScriptStream AI
              </span>
              <span className="text-[10px] uppercase tracking-widest bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 px-2 py-0.5 rounded-full font-semibold">
                Studio
              </span>
            </div>
            <p className="text-xs text-slate-400 hidden sm:block">Text-to-Speech & Video Synth</p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex items-center space-x-1 bg-slate-950/80 p-1.5 rounded-xl border border-slate-800/80">
          <button
            onClick={() => onSelectMode('tts')}
            className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
              currentMode === 'tts'
                ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-600/30 font-semibold'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
            id="nav-tts-btn"
          >
            <Volume2 className="w-4 h-4" />
            <span>Text to Speech</span>
          </button>

          <button
            onClick={() => onSelectMode('video')}
            className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
              currentMode === 'video'
                ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-600/30 font-semibold'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
            id="nav-video-btn"
          >
            <Video className="w-4 h-4" />
            <span>Prompt to Video</span>
          </button>

          <button
            onClick={() => onSelectMode('storyboard')}
            className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
              currentMode === 'storyboard'
                ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-600/30 font-semibold'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
            id="nav-storyboard-btn"
          >
            <Film className="w-4 h-4" />
            <span className="hidden md:inline">Full Storyboard Studio</span>
            <span className="md:hidden">Storyboard</span>
          </button>

          <button
            onClick={() => onSelectMode('history')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all relative ${
              currentMode === 'history'
                ? 'bg-slate-800 text-slate-100 border border-slate-700'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
            id="nav-history-btn"
          >
            <History className="w-4 h-4" />
            <span className="hidden sm:inline">Library</span>
            {savedItemCount > 0 && (
              <span className="bg-indigo-500 text-white text-[10px] font-bold px-1.5 py-0.2 rounded-full ml-1">
                {savedItemCount}
              </span>
            )}
          </button>
        </nav>
      </div>
    </header>
  );
};
