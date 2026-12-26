import { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Navbar } from './components/Navbar';
import { SectorMap } from './components/SectorMap';
import { MissionView } from './components/MissionView';
import { InteractiveLab } from './components/InteractiveLab';
import { ExamArena } from './components/ExamArena';
import { FormulariumModal } from './components/FormulariumModal';
import { BadgeGallery } from './components/BadgeGallery';
import { SECTORS, BADGES } from './data/chaptersData';
import { SectorId, UserProgress } from './types/game';

const INITIAL_PROGRESS: UserProgress = {
  xp: 150,
  level: 1,
  repairedSectors: [],
  completedSteps: {},
  examScore: { answered: 0, correct: 0 },
  unlockedBadges: []
};

export function App() {
  const [activeView, setActiveView] = useState<'map' | 'mission' | 'lab' | 'exam' | 'formulas' | 'badges'>('map');
  const [selectedSectorId, setSelectedSectorId] = useState<SectorId>('sector-1');

  // Load progress from localStorage
  const [progress, setProgress] = useState<UserProgress>(() => {
    try {
      const saved = localStorage.getItem('chronos_material_progress');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch {
      // ignore
    }
    return INITIAL_PROGRESS;
  });

  // Save progress to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('chronos_material_progress', JSON.stringify(progress));
    } catch {
      // ignore
    }
  }, [progress]);

  const handleSelectSector = (sectorId: SectorId) => {
    setSelectedSectorId(sectorId);
    setActiveView('mission');
  };

  const handleCompleteSector = (sectorId: SectorId, xpGained: number) => {
    setProgress((prev) => {
      const alreadyRepaired = prev.repairedSectors.includes(sectorId);
      const newRepaired = alreadyRepaired
        ? prev.repairedSectors
        : [...prev.repairedSectors, sectorId];

      const newXP = prev.xp + (alreadyRepaired ? Math.round(xpGained * 0.2) : xpGained);

      // Check badges
      const newBadges = [...prev.unlockedBadges];
      const matchedBadge = BADGES.find((b) => b.sectorReq === sectorId);
      if (matchedBadge && !newBadges.includes(matchedBadge.id)) {
        newBadges.push(matchedBadge.id);
      }

      // If all 7 sectors are repaired, grant grandmaster badge
      if (newRepaired.length === 7 && !newBadges.includes('badge-master')) {
        newBadges.push('badge-master');
        setTimeout(() => {
          confetti({
            particleCount: 200,
            spread: 100,
            origin: { y: 0.4 }
          });
        }, 500);
      }

      return {
        ...prev,
        xp: newXP,
        repairedSectors: newRepaired,
        unlockedBadges: newBadges
      };
    });
  };

  const handleResetProgress = () => {
    if (window.confirm('Weet je zeker dat je je voortgang wilt resetten naar de beginstatus?')) {
      setProgress(INITIAL_PROGRESS);
      setActiveView('map');
      try {
        localStorage.removeItem('chronos_material_progress');
      } catch {
        // ignore
      }
    }
  };

  const currentSectorData = SECTORS.find((s) => s.id === selectedSectorId) || SECTORS[0];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-cyan-500 selection:text-slate-950">
      {/* Station HUD Navbar */}
      <Navbar
        activeView={activeView}
        setActiveView={setActiveView}
        progress={progress}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeView === 'map' && (
          <SectorMap
            onSelectSector={handleSelectSector}
            progress={progress}
          />
        )}

        {activeView === 'mission' && (
          <MissionView
            sector={currentSectorData}
            onBackToMap={() => setActiveView('map')}
            onCompleteSector={handleCompleteSector}
            progress={progress}
          />
        )}

        {activeView === 'lab' && <InteractiveLab />}

        {activeView === 'exam' && <ExamArena />}

        {activeView === 'formulas' && <FormulariumModal />}

        {activeView === 'badges' && <BadgeGallery progress={progress} />}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950/80 py-6 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4 font-mono">
          <div>
            Ruimtestation Chronos • Materiaalkunde Cursus 2026–2027 (H2 t/m H25)
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={() => setActiveView('formulas')}
              className="text-slate-400 hover:text-cyan-400 transition-colors"
            >
              Bekijk Formularium
            </button>
            <span>•</span>
            <button
              onClick={() => setActiveView('lab')}
              className="text-slate-400 hover:text-cyan-400 transition-colors"
            >
              Laboratorium
            </button>
            <span>•</span>
            <button
              onClick={handleResetProgress}
              className="text-rose-400 hover:text-rose-300 transition-colors"
            >
              Reset Voortgang
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
