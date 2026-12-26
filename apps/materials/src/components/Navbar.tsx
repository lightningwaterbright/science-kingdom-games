import React from 'react';
import { 
  ShieldCheck, 
  Map, 
  FlaskConical, 
  GraduationCap, 
  BookOpen, 
  Award, 
  Zap,
  Terminal
} from 'lucide-react';
import { UserProgress } from '../types/game';

interface NavbarProps {
  activeView: 'map' | 'mission' | 'lab' | 'exam' | 'formulas' | 'badges';
  setActiveView: (view: 'map' | 'mission' | 'lab' | 'exam' | 'formulas' | 'badges') => void;
  progress: UserProgress;
}

export const Navbar: React.FC<NavbarProps> = ({ activeView, setActiveView, progress }) => {
  const integrityPercent = Math.round((progress.repairedSectors.length / 7) * 100);

  const getRankTitle = (xp: number) => {
    if (xp >= 2500) return 'Grootmeester der Materiaalkunde';
    if (xp >= 1800) return 'Hoofdingenieur van Station Chronos';
    if (xp >= 1200) return 'Senior Materiaalkundig Specialist';
    if (xp >= 700) return 'Kristallografisch Ingenieur';
    if (xp >= 300) return 'Junior Materiaalkundige';
    return 'Technicus-in-Opleiding';
  };

  return (
    <header className="sticky top-0 z-50 bg-slate-950/85 backdrop-blur-md border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          
          {/* Station Brand / Logo */}
          <div 
            onClick={() => setActiveView('map')}
            className="flex items-center gap-3 cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-slate-950 shadow-lg shadow-cyan-500/20 group-hover:scale-105 transition-transform">
              <Terminal className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-black text-white tracking-wider text-base">CHRONOS</span>
                <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-cyan-950 text-cyan-400 border border-cyan-800">
                  PROTOCOL 2026-2027
                </span>
              </div>
              <div className="text-xs text-slate-400 font-mono flex items-center gap-1.5">
                <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                Materiaalkunde Opleidingssimulator
              </div>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center gap-1">
            <button
              onClick={() => setActiveView('map')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all ${
                activeView === 'map' || activeView === 'mission'
                  ? 'bg-slate-800 text-cyan-400 border border-slate-700'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
              }`}
            >
              <Map className="w-4 h-4" />
              Sectoren (Campagne)
            </button>

            <button
              onClick={() => setActiveView('lab')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all ${
                activeView === 'lab'
                  ? 'bg-slate-800 text-cyan-400 border border-slate-700'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
              }`}
            >
              <FlaskConical className="w-4 h-4" />
              Virtueel Lab
            </button>

            <button
              onClick={() => setActiveView('exam')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all ${
                activeView === 'exam'
                  ? 'bg-slate-800 text-cyan-400 border border-slate-700'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
              }`}
            >
              <GraduationCap className="w-4 h-4" />
              Examen Arena
            </button>

            <button
              onClick={() => setActiveView('formulas')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all ${
                activeView === 'formulas'
                  ? 'bg-slate-800 text-cyan-400 border border-slate-700'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              Formularium (H2-H25)
            </button>

            <button
              onClick={() => setActiveView('badges')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all ${
                activeView === 'badges'
                  ? 'bg-slate-800 text-cyan-400 border border-slate-700'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
              }`}
            >
              <Award className="w-4 h-4" />
              Badges ({progress.unlockedBadges.length}/7)
            </button>
          </nav>

          {/* Player Stats HUD */}
          <div className="flex items-center gap-4">
            {/* Station Integrity */}
            <div className="hidden sm:flex flex-col items-end">
              <div className="flex items-center gap-1.5 text-xs text-slate-400 font-mono">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>Station Integriteit</span>
                <span className="font-bold text-white">{integrityPercent}%</span>
              </div>
              <div className="w-28 h-1.5 bg-slate-800 rounded-full overflow-hidden mt-1">
                <div 
                  className="h-full bg-gradient-to-r from-cyan-500 to-emerald-400 rounded-full transition-all duration-500"
                  style={{ width: `${integrityPercent}%` }}
                />
              </div>
            </div>

            {/* XP & Rank */}
            <div className="bg-slate-900/90 border border-slate-800 px-3 py-1.5 rounded-xl flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold text-xs">
                <Zap className="w-4 h-4" />
              </div>
              <div className="flex flex-col">
                <div className="text-[10px] font-mono text-slate-400 uppercase tracking-tight">
                  {getRankTitle(progress.xp)}
                </div>
                <div className="text-xs font-bold text-amber-400 font-mono">
                  {progress.xp} XP
                </div>
              </div>
            </div>

          </div>

        </div>

        {/* Mobile Navigation bar */}
        <div className="md:hidden flex items-center justify-around py-2 border-t border-slate-800 text-xs">
          <button
            onClick={() => setActiveView('map')}
            className={`p-2 rounded ${activeView === 'map' ? 'text-cyan-400 font-bold' : 'text-slate-400'}`}
          >
            Sectoren
          </button>
          <button
            onClick={() => setActiveView('lab')}
            className={`p-2 rounded ${activeView === 'lab' ? 'text-cyan-400 font-bold' : 'text-slate-400'}`}
          >
            Lab
          </button>
          <button
            onClick={() => setActiveView('exam')}
            className={`p-2 rounded ${activeView === 'exam' ? 'text-cyan-400 font-bold' : 'text-slate-400'}`}
          >
            Examen
          </button>
          <button
            onClick={() => setActiveView('formulas')}
            className={`p-2 rounded ${activeView === 'formulas' ? 'text-cyan-400 font-bold' : 'text-slate-400'}`}
          >
            Formules
          </button>
          <button
            onClick={() => setActiveView('badges')}
            className={`p-2 rounded ${activeView === 'badges' ? 'text-cyan-400 font-bold' : 'text-slate-400'}`}
          >
            Badges
          </button>
        </div>
      </div>
    </header>
  );
};
