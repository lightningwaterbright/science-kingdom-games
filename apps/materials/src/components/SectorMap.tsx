import React from 'react';
import { 
  CheckCircle2, 
  AlertTriangle, 
  ChevronRight, 
  Sparkles, 
  Layers, 
  Cpu, 
  ShieldAlert, 
  Flame, 
  GitFork, 
  Wrench,
  Activity
} from 'lucide-react';
import { SECTORS } from '../data/chaptersData';
import { SectorId, UserProgress } from '../types/game';

interface SectorMapProps {
  onSelectSector: (sectorId: SectorId) => void;
  progress: UserProgress;
}

export const SectorMap: React.FC<SectorMapProps> = ({ onSelectSector, progress }) => {
  const getSectorIcon = (num: number) => {
    switch (num) {
      case 1: return <Activity className="w-5 h-5 text-cyan-400" />;
      case 2: return <Cpu className="w-5 h-5 text-emerald-400" />;
      case 3: return <Flame className="w-5 h-5 text-amber-400" />;
      case 4: return <GitFork className="w-5 h-5 text-purple-400" />;
      case 5: return <Layers className="w-5 h-5 text-indigo-400" />;
      case 6: return <ShieldAlert className="w-5 h-5 text-rose-400" />;
      case 7: return <Wrench className="w-5 h-5 text-teal-400" />;
      default: return <Activity className="w-5 h-5 text-cyan-400" />;
    }
  };

  return (
    <div className="space-y-8">
      {/* Hero Narrative Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-slate-950 to-cyan-950 border border-cyan-500/20 p-8 shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/80 border border-cyan-500/30 text-cyan-400 text-xs font-mono uppercase tracking-wider mb-4">
            <Sparkles className="w-3.5 h-3.5" />
            Noodprotocol: Ruimtestation Chronos
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight leading-tight">
            De Materiaalmeester: <span className="text-cyan-400">Protocol Chronos</span>
          </h1>
          <p className="mt-3 text-slate-300 text-sm sm:text-base leading-relaxed">
            Een kosmische gravitatieschok heeft de zeven vitale sectoren van Ruimtestation Chronos beschadigd. Als Senior Materiaalkundig Ingenieur moet je de wetten van stijfheid, kristalroosters, fasediagrammen, composieten en breukmechanica toepassen om de stationintegriteit te herstellen.
          </p>

          <div className="mt-6 flex flex-wrap gap-4 text-xs font-mono">
            <div className="flex items-center gap-2 bg-slate-900/80 border border-slate-800 px-3.5 py-2 rounded-xl text-slate-300">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <span>Cursus 2026–2027 • Volledige Leerinhoud (H2 t/m H25)</span>
            </div>
            <div className="flex items-center gap-2 bg-slate-900/80 border border-slate-800 px-3.5 py-2 rounded-xl text-slate-300">
              <span>Sectoren Hersteld:</span>
              <span className="text-cyan-400 font-bold">{progress.repairedSectors.length} / 7</span>
            </div>
          </div>
        </div>
      </div>

      {/* Sector Grid */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <span>Missieoverzicht: De 7 Sectoren</span>
          </h2>
          <span className="text-xs font-mono text-slate-400">
            Klik op een sector om de herstelmissie te starten
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {SECTORS.map((sec) => {
            const isRepaired = progress.repairedSectors.includes(sec.id);

            return (
              <div
                key={sec.id}
                onClick={() => onSelectSector(sec.id)}
                className={`group relative flex flex-col justify-between p-6 rounded-2xl border transition-all duration-300 cursor-pointer backdrop-blur-sm ${
                  isRepaired
                    ? 'bg-emerald-950/20 border-emerald-500/30 hover:border-emerald-500/60 shadow-lg shadow-emerald-950/20'
                    : 'bg-slate-900/70 border-slate-800 hover:border-cyan-500/50 hover:bg-slate-900/90 shadow-xl'
                }`}
              >
                <div>
                  {/* Top Badge Row */}
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-center">
                        {getSectorIcon(sec.number)}
                      </div>
                      <div>
                        <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-wider block">
                          Sector 0{sec.number}
                        </span>
                        <span className="text-xs font-semibold text-slate-300">
                          {sec.stationSystem}
                        </span>
                      </div>
                    </div>

                    {isRepaired ? (
                      <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-400 bg-emerald-950/60 border border-emerald-800 px-2 py-1 rounded-lg">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        HERSTELD
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-[11px] font-bold text-amber-400 bg-amber-950/60 border border-amber-800 px-2 py-1 rounded-lg">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        CRISIS
                      </span>
                    )}
                  </div>

                  {/* Title & Subtitle */}
                  <h3 className="text-lg font-black text-white group-hover:text-cyan-300 transition-colors">
                    {sec.title}
                  </h3>
                  <div className="text-xs text-slate-400 font-mono mb-3">
                    {sec.subtitle}
                  </div>

                  {/* Syllabus Chapters tag */}
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {sec.chapters.map((ch, idx) => (
                      <span
                        key={idx}
                        className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-950 text-slate-300 border border-slate-800"
                      >
                        {ch}
                      </span>
                    ))}
                  </div>

                  {/* Short Description */}
                  <p className="text-xs text-slate-400 leading-relaxed mb-4">
                    {sec.description}
                  </p>
                </div>

                {/* Footer with XP and Action */}
                <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between">
                  <span className="text-xs font-mono font-bold text-amber-400">
                    +{sec.rewardXP} XP
                  </span>
                  <div className="flex items-center gap-1 text-xs font-bold text-cyan-400 group-hover:translate-x-1 transition-transform">
                    <span>{isRepaired ? 'Opnieuw Oefenen' : 'Start Missie'}</span>
                    <ChevronRight className="w-4 h-4" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
