import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { 
  ArrowLeft, 
  HelpCircle, 
  CheckCircle2, 
  XCircle, 
  ChevronRight, 
  Terminal, 
  Award,
  Sparkles
} from 'lucide-react';
import { SectorData, UserProgress } from '../types/game';

interface MissionViewProps {
  sector: SectorData;
  onBackToMap: () => void;
  onCompleteSector: (sectorId: SectorData['id'], xpGained: number) => void;
  progress: UserProgress;
}

export const MissionView: React.FC<MissionViewProps> = ({
  sector,
  onBackToMap,
  onCompleteSector,
  progress
}) => {
  const [currentStepIndex, setCurrentStepIndex] = useState<number>(0);
  const [selectedChoiceId, setSelectedChoiceId] = useState<string | null>(null);
  const [numericAnswer, setNumericAnswer] = useState<string>('');
  const [hasChecked, setHasChecked] = useState<boolean>(false);
  const [isCurrentCorrect, setIsCurrentCorrect] = useState<boolean>(false);
  const [showHint, setShowHint] = useState<boolean>(false);
  const [isMissionComplete, setIsMissionComplete] = useState<boolean>(
    progress.repairedSectors.includes(sector.id)
  );

  const step = sector.steps[currentStepIndex];

  // Handle checking multiple choice or calculation
  const handleCheckAnswer = () => {
    if (step.taskType === 'multiple-choice') {
      const choice = step.choices?.find((c) => c.id === selectedChoiceId);
      const correct = choice?.isCorrect || false;
      setIsCurrentCorrect(correct);
      setHasChecked(true);
    } else if (step.taskType === 'calculation') {
      const val = parseFloat(numericAnswer.replace(',', '.'));
      const target = step.correctNumericValue || 0;
      const tol = step.tolerance || 0.05;
      const minVal = target * (1 - tol);
      const maxVal = target * (1 + tol);

      const correct = !isNaN(val) && val >= minVal && val <= maxVal;
      setIsCurrentCorrect(correct);
      setHasChecked(true);
    }
  };

  const handleNextStep = () => {
    if (currentStepIndex < sector.steps.length - 1) {
      setCurrentStepIndex(currentStepIndex + 1);
      setSelectedChoiceId(null);
      setNumericAnswer('');
      setHasChecked(false);
      setIsCurrentCorrect(false);
      setShowHint(false);
    } else {
      // Sector finished!
      setIsMissionComplete(true);
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
      onCompleteSector(sector.id, sector.rewardXP);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Top Header & Back Button */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBackToMap}
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:border-slate-700 text-xs font-semibold transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
          Terug naar Station Kaart
        </button>

        <div className="text-xs font-mono text-cyan-400">
          Sector 0{sector.number} • {sector.stationSystem}
        </div>
      </div>

      {/* Sector Narrative Briefing Card */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-cyan-950 border border-cyan-800 flex items-center justify-center text-cyan-400 shrink-0">
            <Terminal className="w-6 h-6" />
          </div>
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-bold text-cyan-400 uppercase">
                COMMUNICATIEKANAAL // {sector.narrativeBriefing.speaker}
              </span>
            </div>
            <p className="text-slate-200 text-sm leading-relaxed italic">
              &ldquo;{sector.narrativeBriefing.text}&rdquo;
            </p>
            <div className="bg-amber-950/40 border border-amber-800/60 p-2.5 rounded-lg text-xs text-amber-300">
              <strong>Kritieke Richtlijn:</strong> {sector.narrativeBriefing.criticalWarning}
            </div>
          </div>
        </div>
      </div>

      {/* Step Progress Tracker */}
      <div className="flex items-center justify-between px-1">
        <span className="text-xs font-mono text-slate-400">
          Stap {currentStepIndex + 1} van {sector.steps.length}: <strong className="text-white">{step.title}</strong>
        </span>
        <div className="flex gap-1.5">
          {sector.steps.map((_, idx) => (
            <div
              key={idx}
              className={`h-2 rounded-full transition-all ${
                idx === currentStepIndex
                  ? 'w-8 bg-cyan-400'
                  : idx < currentStepIndex
                  ? 'w-4 bg-emerald-400'
                  : 'w-4 bg-slate-800'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Main Challenge Card */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-2xl space-y-6">
        {/* Context & Theory Section */}
        <div className="space-y-4">
          <div className="p-4 bg-slate-950/80 border border-slate-800 rounded-xl space-y-2">
            <div className="text-xs font-mono uppercase text-slate-400 font-bold">
              Operationele Context & Diagnose
            </div>
            <p className="text-sm text-slate-200 leading-relaxed">
              {step.context}
            </p>
          </div>

          {step.theorySnippet && (
            <div className="p-4 bg-cyan-950/20 border border-cyan-800/40 rounded-xl space-y-2">
              <div className="text-xs font-mono uppercase text-cyan-400 font-bold flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                Theoretisch Kernbegrip
              </div>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed whitespace-pre-line">
                {step.theorySnippet}
              </p>
              {step.formula && (
                <div className="mt-2 font-mono text-xs bg-slate-950 p-2.5 rounded-lg border border-slate-800 text-cyan-300 font-bold">
                  {step.formula}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Question Prompt */}
        <div className="border-t border-slate-800 pt-5 space-y-4">
          <h3 className="text-base sm:text-lg font-bold text-white leading-snug">
            {step.question}
          </h3>

          {/* Multiple Choice Mode */}
          {step.taskType === 'multiple-choice' && step.choices && (
            <div className="space-y-2.5">
              {step.choices.map((choice) => {
                const isSelected = selectedChoiceId === choice.id;
                let choiceStyle = 'border-slate-800 bg-slate-950/60 hover:border-slate-700 text-slate-300';

                if (hasChecked) {
                  if (choice.isCorrect) {
                    choiceStyle = 'border-emerald-500 bg-emerald-950/30 text-emerald-200';
                  } else if (isSelected && !choice.isCorrect) {
                    choiceStyle = 'border-rose-500 bg-rose-950/30 text-rose-200';
                  }
                } else if (isSelected) {
                  choiceStyle = 'border-cyan-500 bg-cyan-950/30 text-cyan-200';
                }

                return (
                  <button
                    key={choice.id}
                    disabled={hasChecked}
                    onClick={() => setSelectedChoiceId(choice.id)}
                    className={`w-full text-left p-4 rounded-xl border transition-all flex items-start gap-3 text-xs sm:text-sm ${choiceStyle}`}
                  >
                    <div className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 mt-0.5 ${
                      isSelected ? 'border-cyan-400 bg-cyan-500/20' : 'border-slate-700'
                    }`}>
                      {isSelected && <div className="w-2 h-2 rounded-full bg-cyan-400" />}
                    </div>
                    <span className="leading-relaxed">{choice.text}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Calculation Mode */}
          {step.taskType === 'calculation' && (
            <div className="space-y-3 max-w-md">
              <label className="text-xs font-mono text-slate-400 block">
                Voer je numerieke berekening in ({step.unit}):
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  disabled={hasChecked && isCurrentCorrect}
                  placeholder="bv. 42.5"
                  value={numericAnswer}
                  onChange={(e) => setNumericAnswer(e.target.value)}
                  className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 font-mono text-sm text-white focus:outline-none focus:border-cyan-500"
                />
                <span className="px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl font-mono text-xs text-slate-400 flex items-center">
                  {step.unit}
                </span>
              </div>
            </div>
          )}

          {/* Action Row */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-4">
            <div className="flex gap-2">
              {!hasChecked && (
                <button
                  disabled={step.taskType === 'multiple-choice' ? !selectedChoiceId : !numericAnswer}
                  onClick={handleCheckAnswer}
                  className="px-6 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 disabled:bg-slate-800 disabled:text-slate-600 font-bold text-xs text-slate-950 transition-all shadow-lg shadow-cyan-500/20"
                >
                  Controleer Antwoord
                </button>
              )}

              {step.hint && (
                <button
                  onClick={() => setShowHint(!showHint)}
                  className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 hover:border-slate-700 text-xs text-slate-400 flex items-center gap-1.5"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  {showHint ? 'Verberg Hint' : 'Toon Hint'}
                </button>
              )}
            </div>

            {hasChecked && (
              <button
                onClick={handleNextStep}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 font-bold text-xs text-slate-950 transition-all shadow-lg shadow-emerald-500/20"
              >
                <span>
                  {currentStepIndex < sector.steps.length - 1 ? 'Volgende Stap' : 'Voltooi Sector'}
                </span>
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Hint view */}
          {showHint && step.hint && (
            <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-xs font-mono text-amber-300">
              💡 <strong>Hint:</strong> {step.hint}
            </div>
          )}

          {/* Post-Check Feedback Box */}
          {hasChecked && (
            <div
              className={`p-4 rounded-xl border text-xs sm:text-sm space-y-2 animate-in fade-in duration-300 ${
                isCurrentCorrect
                  ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-200'
                  : 'bg-rose-950/40 border-rose-500/40 text-rose-200'
              }`}
            >
              <div className="flex items-center gap-2 font-bold font-mono">
                {isCurrentCorrect ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>UITSTEKEND INGENIEURSWERK!</span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-4 h-4 text-rose-400" />
                    <span>DIAGNOSE ONJUIST — LEES DE UITLEG:</span>
                  </>
                )}
              </div>
              <p className="text-slate-300 leading-relaxed text-xs">
                {step.explanation}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Completion Modal Overlay if Finished */}
      {isMissionComplete && (
        <div className="bg-gradient-to-r from-emerald-950/90 to-cyan-950/90 border border-emerald-500/40 rounded-2xl p-8 text-center space-y-4 shadow-2xl">
          <div className="w-16 h-16 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center mx-auto border border-emerald-500/30">
            <Award className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-black text-white">
            Sector 0{sector.number} Succesvol Hersteld!
          </h2>
          <p className="text-slate-300 text-sm max-w-xl mx-auto">
            De systemen van {sector.stationSystem} functioneren weer binnen nominale ontwerptoleranties. Je hebt +{sector.rewardXP} XP verdiend!
          </p>
          <div className="pt-2">
            <button
              onClick={onBackToMap}
              className="px-8 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm shadow-xl shadow-emerald-500/20 transition-all"
            >
              Keer Terug naar Station Kaart
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
