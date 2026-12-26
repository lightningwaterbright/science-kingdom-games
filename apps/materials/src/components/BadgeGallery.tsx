import React from 'react';
import { 
  Award, 
  Activity, 
  Boxes, 
  Flame, 
  GitFork, 
  Layers, 
  ShieldAlert, 
  CheckCircle2, 
  Lock
} from 'lucide-react';
import { BADGES } from '../data/chaptersData';
import { UserProgress } from '../types/game';

interface BadgeGalleryProps {
  progress: UserProgress;
}

export const BadgeGallery: React.FC<BadgeGalleryProps> = ({ progress }) => {
  const getBadgeIcon = (iconName: string) => {
    switch (iconName) {
      case 'Activity': return <Activity className="w-6 h-6" />;
      case 'Boxes': return <Boxes className="w-6 h-6" />;
      case 'Flame': return <Flame className="w-6 h-6" />;
      case 'GitFork': return <GitFork className="w-6 h-6" />;
      case 'Layers': return <Layers className="w-6 h-6" />;
      case 'ShieldAlert': return <ShieldAlert className="w-6 h-6" />;
      case 'Award': return <Award className="w-6 h-6" />;
      default: return <Award className="w-6 h-6" />;
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-amber-400 font-mono text-xs uppercase tracking-wider mb-1">
            <Award className="w-4 h-4" />
            Station Chronos Erehal • Badges & Onderscheidingen
          </div>
          <h2 className="text-2xl font-black text-white">Ingenieursonderscheidingen</h2>
          <p className="text-slate-400 text-xs sm:text-sm mt-1">
            Ontgrendel badges door sectoren te herstellen en ingewikkelde materiaalkundige vraagstukken op te lossen.
          </p>
        </div>

        <div className="bg-slate-950 border border-slate-800 px-4 py-2.5 rounded-xl text-right">
          <div className="text-[10px] font-mono text-slate-500 uppercase">Behaalde Onderscheidingen</div>
          <div className="text-base font-bold font-mono text-amber-400">
            {progress.unlockedBadges.length} / {BADGES.length} Badges
          </div>
        </div>
      </div>

      {/* Badges Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {BADGES.map((b) => {
          const isUnlocked = progress.unlockedBadges.includes(b.id);

          return (
            <div
              key={b.id}
              className={`p-5 rounded-2xl border transition-all flex items-start gap-4 ${
                isUnlocked
                  ? 'bg-amber-950/15 border-amber-500/40 shadow-lg shadow-amber-950/20'
                  : 'bg-slate-900/40 border-slate-800/80 opacity-60'
              }`}
            >
              <div
                className={`w-12 h-12 rounded-2xl border flex items-center justify-center shrink-0 ${
                  isUnlocked
                    ? 'bg-amber-500/20 border-amber-500/40 text-amber-400 shadow-md shadow-amber-500/10'
                    : 'bg-slate-950 border-slate-800 text-slate-600'
                }`}
              >
                {getBadgeIcon(b.icon)}
              </div>

              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h3 className={`text-sm font-bold ${isUnlocked ? 'text-white' : 'text-slate-400'}`}>
                    {b.title}
                  </h3>
                  {isUnlocked ? (
                    <span className="flex items-center gap-0.5 text-[10px] font-bold text-emerald-400 bg-emerald-950/80 px-1.5 py-0.5 rounded border border-emerald-800">
                      <CheckCircle2 className="w-3 h-3" />
                      ONTGRENDELD
                    </span>
                  ) : (
                    <span className="flex items-center gap-0.5 text-[10px] font-bold text-slate-500 bg-slate-950 px-1.5 py-0.5 rounded border border-slate-800">
                      <Lock className="w-3 h-3" />
                      VERGRENDELD
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">{b.description}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
