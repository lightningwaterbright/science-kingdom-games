import React, { useState } from 'react';
import { 
  GraduationCap, 
  BookOpen, 
  ArrowRight, 
  RotateCcw,
  Sparkles
} from 'lucide-react';

interface ExamQuestion {
  id: string;
  chapter: string;
  title: string;
  scenario: string;
  question: string;
  formulaHint: string;
  options: {
    id: string;
    text: string;
    isCorrect: boolean;
    explanation: string;
  }[];
  detailedSolution: string;
}

const EXAM_QUESTIONS: ExamQuestion[] = [
  {
    id: 'exam-1',
    chapter: 'H2 & H10 Mechanica',
    title: 'Integratieoefening: Biaxiale Spanningstoestand & Poisson-Verhindering',
    scenario: 'Een dunne rechthoekige stalen plaat wordt in de x-richting belast met een trekspanning σx = 240 MPa. De vervorming in de y-richting wordt echter VOLLEDIG verhinderd door twee starre zijgeleiders (dus εy = 0). De z-richting is vrij van spanning (σz = 0). Voor dit staal geldt: E = 210 GPa en ν = 0.30.',
    question: 'Welke reactiespanning σy ontstaat in de verhinderde y-richting volgens de veralgemeende wet van Hooke?',
    formulaHint: 'εy = (1/E) [σy - ν(σx + σz)] = 0  ==>  σy = ν · σx',
    options: [
      {
        id: 'o1',
        text: 'σy = +72 MPa (Trekspanning)',
        isCorrect: true,
        explanation: 'Correct! Omdat de plaat in x-richting rekt, wil ze in y-richting dwarscontracteren (krimpen). Doordat de wanden dit tegenhouden, moeten ze de plaat uit elkaar trekken, wat resulteert in een positieve trekspanning σy = 0.30 × 240 MPa = +72 MPa!'
      },
      {
        id: 'o2',
        text: 'σy = -72 MPa (Drukspanning)',
        isCorrect: false,
        explanation: 'Fout! De plaat wil inkrimpen door Poisson. De verhinderde krimp veroorzaakt trek, geen druk!'
      },
      {
        id: 'o3',
        text: 'σy = 0 MPa',
        isCorrect: false,
        explanation: 'Fout! Als vervorming verhinderd wordt, ontstaat er altijd een reactiespanning.'
      }
    ],
    detailedSolution: 'Uit de veralgemeende wet van Hooke in 3D: εy = (1/E)[σy - ν(σx + σz)]. Aangezien εy = 0 en σz = 0, volgt direct: σy - ν·σx = 0, oftewel σy = ν·σx = 0.30 · 240 MPa = +72 MPa.'
  },
  {
    id: 'exam-2',
    chapter: 'H14 Fasentransformaties',
    title: 'Integratieoefening: Eutectoïd Staal, Afkoelsnelheid & Martensiet',
    scenario: 'Een as van eutectoïd staal (0.76% C) wordt verhit tot 850°C (volledig austeniet γ) en vervolgens op twee verschillende wijzen afgekoeld: Monster 1 koelt zeer langzaam af in de oven; Monster 2 wordt abrupt afgeschrikt in koud water.',
    question: 'Welke microstructuur en mechanische eigenschappen verwachten we respectievelijk voor Monster 1 en Monster 2?',
    formulaHint: 'Langzaam: diffuse perliettekstuur (α + Fe3C lamellen). Afschrikken: diffusieloze BCT Martensiet (zeer hard en bros).',
    options: [
      {
        id: 'o1',
        text: 'Monster 1: 100% Perliet (matig hard, ductiel) | Monster 2: Martensiet (zeer hard, bros)',
        isCorrect: true,
        explanation: 'Exact! Bij langzame afkoeling heeft koolstof voldoende tijd om te diffunderen en vormt zich lamellair perliet. Bij snel afschrikken is er geen tijd voor diffusie en klapt het KVG rooster afschuivend om naar tetragonale martensiet (BCT).'
      },
      {
        id: 'o2',
        text: 'Monster 1: Martensiet | Monster 2: Perliet',
        isCorrect: false,
        explanation: 'Fout! Afschrikken leidt tot martensiet, niet langzaam koelen.'
      },
      {
        id: 'o3',
        text: 'Beide monsters bevatten zuiver ferriet en grafiet.',
        isCorrect: false,
        explanation: 'Fout! In staal vormt koolstof cementiet (Fe3C) of raakt opgesloten in martensiet.'
      }
    ],
    detailedSolution: 'Bij T < 727°C is austeniet instabiel. Langzame afkoeling volgt het evenwichtsdiagram naar perliet (afwisselende platen van ferriet en cementiet). Snel afschrikken voorbij de kritieke afkoelsnelheid doorkruist de TTT-curve zonder diffusie, waardoor oververzadigd martensiet ontstaat met extreme hardheid.'
  },
  {
    id: 'exam-3',
    chapter: 'H15 Composieten',
    title: 'Integratieoefening: Unidirectionele Composiet & Breukvolgorde',
    scenario: 'Een unidirectionele trekstaaf van koolstofvezel/epoxy heeft de volgende eigenschappen:\n- Vezels: Ef = 250 GPa, breukrek εf,br = 0.012 (1.2%)\n- Matrix: Em = 3.2 GPa, breukrek εm,br = 0.045 (4.5%)\nVezelvolumefractie Vf = 0.55.',
    question: 'Als deze composiet in de vezelrichting (longitudinaal) op trek wordt belast, welke component breekt dan EERST?',
    formulaHint: 'Iso-rek toestand: εc = εf = εm. Vergelijk de breukrekken van vezel en matrix.',
    options: [
      {
        id: 'o1',
        text: 'De koolstofvezels breken eerst (bij ε = 0.012), omdat hun breukrek veel kleiner is dan die van de matrix.',
        isCorrect: true,
        explanation: 'Uitstekend! In een longitudinale belasting ondergaan vezel en matrix exact dezelfde rek (iso-rek). Omdat de stijve vezels slechts 1.2% rek aankunnen terwijl de matrix 4.5% aankan, breken de vezels als eerste bij ε = 0.012!'
      },
      {
        id: 'o2',
        text: 'De epoxymatrix breekt eerst, omdat epoxy een veel lagere E-modulus heeft.',
        isCorrect: false,
        explanation: 'Fout! Breuk wordt bepaald door de breukrek, niet door de E-modulus.'
      },
      {
        id: 'o3',
        text: 'Vezel en matrix bezwijken gelijktijdig.',
        isCorrect: false,
        explanation: 'Fout! Hun breukrekken verschillen significant (1.2% vs 4.5%).'
      }
    ],
    detailedSolution: 'Onder iso-rek voorwaarde (ε_composiet = ε_vezel = ε_matrix) bereiken de koolstofvezels hun maximale rek (1.2%) ruim voordat de taaiere polymeermatrix (4.5%) bezwijkt. Zodra de vezels breken, moet de zwakke matrix plots alle kracht dragen en breekt de composiet onmiddellijk catastrofaal door.'
  },
  {
    id: 'exam-4',
    chapter: 'H16 & H17 Breuk & Vermoeiing',
    title: 'Integratieoefening: Scheurdetectie & Kritieke Scheurlengte',
    scenario: 'Een vliegtuigrompplaat wordt cyclisch belast met een trekspanningsamplitude σmax = 200 MPa. Het materiaal heeft een breuktaaiheid KIc = 40 MPa·√m. Geometriefactor Y = 1.12.',
    question: 'Bereken de kritieke halve scheurlengte a_crit waarbij plotse catastrofale brosse restbreuk optreedt.',
    formulaHint: 'KI = Y · σ · √(π · a) = KIc  ==>  a_crit = (1/π) · [KIc / (Y · σ)]²',
    options: [
      {
        id: 'o1',
        text: 'a_crit ≈ 10.1 mm (0.0101 m)',
        isCorrect: true,
        explanation: 'Correct! KIc / (Y·σ) = 40 / (1.12 × 200) = 40 / 224 ≈ 0.17857. Kwadrateer: 0.03188. Deel door π: a_crit = 0.03188 / 3.14159 ≈ 0.01015 m = 10.1 mm!'
      },
      {
        id: 'o2',
        text: 'a_crit ≈ 52.3 mm',
        isCorrect: false,
        explanation: 'Fout! Controleer je breukmechanische formule en de deling door π.'
      },
      {
        id: 'o3',
        text: 'a_crit ≈ 1.2 mm',
        isCorrect: false,
        explanation: 'Fout! Dat is veel te klein voor deze taaiheid en spanning.'
      }
    ],
    detailedSolution: 'Stel KI = KIc: 1.12 · 200 MPa · √(π·a) = 40 MPa·√m. Dit geeft √(π·a) = 40 / 224 = 0.1786 m^(1/2). Kwadrateren geeft π·a = 0.03189 m, dus a_crit = 0.01015 m ≈ 10.1 mm.'
  }
];

export const ExamArena: React.FC = () => {
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [selectedOptId, setSelectedOptId] = useState<string | null>(null);
  const [hasSubmitted, setHasSubmitted] = useState<boolean>(false);
  const [showSolution, setShowSolution] = useState<boolean>(false);
  const [score, setScore] = useState<{ correct: number; total: number }>({ correct: 0, total: 0 });

  const q = EXAM_QUESTIONS[currentIdx];

  const handleSubmit = () => {
    if (!selectedOptId) return;
    const opt = q.options.find((o) => o.id === selectedOptId);
    const isCorrect = opt?.isCorrect || false;

    setScore((prev) => ({
      correct: prev.correct + (isCorrect ? 1 : 0),
      total: prev.total + 1
    }));
    setHasSubmitted(true);
  };

  const handleNext = () => {
    if (currentIdx < EXAM_QUESTIONS.length - 1) {
      setCurrentIdx(currentIdx + 1);
      setSelectedOptId(null);
      setHasSubmitted(false);
      setShowSolution(false);
    } else {
      // Finished all
      setCurrentIdx(0);
      setSelectedOptId(null);
      setHasSubmitted(false);
      setShowSolution(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header Banner */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-cyan-400 font-mono text-xs uppercase tracking-wider mb-1">
            <GraduationCap className="w-4 h-4" />
            Examenkandidaat Training • KU Leuven / UGent Niveau
          </div>
          <h2 className="text-2xl font-black text-white">Integratieoefeningen & Examenarena</h2>
          <p className="text-slate-400 text-xs sm:text-sm mt-1">
            Realistische examenvraagstukken afgestemd op de lesoefeningen, hefboomregels, en breukmechanica.
          </p>
        </div>

        {/* Score pill */}
        <div className="bg-slate-950 border border-slate-800 p-3 rounded-xl flex items-center gap-3">
          <div className="text-right">
            <div className="text-[10px] font-mono text-slate-500 uppercase">Behaalde Score</div>
            <div className="text-sm font-bold font-mono text-cyan-400">
              {score.correct} / {score.total} Goed ({score.total > 0 ? Math.round((score.correct / score.total) * 100) : 0}%)
            </div>
          </div>
          <button
            onClick={() => {
              setScore({ correct: 0, total: 0 });
              setCurrentIdx(0);
              setSelectedOptId(null);
              setHasSubmitted(false);
              setShowSolution(false);
            }}
            className="p-2 bg-slate-900 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors"
            title="Herstart examen"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Question Card */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-2xl space-y-6">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <span className="px-2.5 py-1 rounded bg-cyan-950 text-cyan-400 border border-cyan-800 text-xs font-mono font-bold">
            {q.chapter}
          </span>
          <span className="text-xs font-mono text-slate-400">
            Vraag {currentIdx + 1} van {EXAM_QUESTIONS.length}
          </span>
        </div>

        <div>
          <h3 className="text-lg font-black text-white mb-2">{q.title}</h3>
          <div className="p-4 bg-slate-950/70 rounded-xl border border-slate-800 text-xs sm:text-sm text-slate-300 leading-relaxed whitespace-pre-line mb-4">
            {q.scenario}
          </div>
          <div className="text-sm sm:text-base font-bold text-cyan-300 mb-2">
            {q.question}
          </div>
          <div className="text-xs font-mono text-slate-400 bg-slate-950/40 p-2.5 rounded-lg border border-slate-800/80">
            📌 <strong>Formulariumreferentie:</strong> {q.formulaHint}
          </div>
        </div>

        {/* Options */}
        <div className="space-y-3">
          {q.options.map((opt) => {
            const isSelected = selectedOptId === opt.id;
            let optClass = 'border-slate-800 bg-slate-950/50 hover:border-slate-700 text-slate-300';

            if (hasSubmitted) {
              if (opt.isCorrect) {
                optClass = 'border-emerald-500 bg-emerald-950/30 text-emerald-200';
              } else if (isSelected && !opt.isCorrect) {
                optClass = 'border-rose-500 bg-rose-950/30 text-rose-200';
              }
            } else if (isSelected) {
              optClass = 'border-cyan-500 bg-cyan-950/30 text-cyan-200';
            }

            return (
              <button
                key={opt.id}
                disabled={hasSubmitted}
                onClick={() => setSelectedOptId(opt.id)}
                className={`w-full text-left p-4 rounded-xl border transition-all flex items-start gap-3 text-xs sm:text-sm ${optClass}`}
              >
                <div className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 mt-0.5 ${
                  isSelected ? 'border-cyan-400 bg-cyan-500/20' : 'border-slate-700'
                }`}>
                  {isSelected && <div className="w-2 h-2 rounded-full bg-cyan-400" />}
                </div>
                <span className="leading-relaxed">{opt.text}</span>
              </button>
            );
          })}
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-800">
          <div className="flex gap-2">
            {!hasSubmitted ? (
              <button
                disabled={!selectedOptId}
                onClick={handleSubmit}
                className="px-6 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 disabled:bg-slate-800 disabled:text-slate-600 font-bold text-xs text-slate-950 transition-all shadow-lg shadow-cyan-500/20"
              >
                Dien Examenantwoord In
              </button>
            ) : (
              <button
                onClick={() => setShowSolution(!showSolution)}
                className="px-4 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-slate-300 hover:text-white flex items-center gap-1.5"
              >
                <BookOpen className="w-4 h-4 text-cyan-400" />
                {showSolution ? 'Verberg Uitgewerkte Redenering' : 'Toon Volledige Uitwerking'}
              </button>
            )}
          </div>

          {hasSubmitted && (
            <button
              onClick={handleNext}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 font-bold text-xs text-slate-950 transition-all shadow-lg shadow-emerald-500/20"
            >
              <span>{currentIdx < EXAM_QUESTIONS.length - 1 ? 'Volgende Opgave' : 'Opnieuw Starten'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Detailed Worked Solution Box */}
        {showSolution && (
          <div className="p-4 bg-slate-950 rounded-xl border border-cyan-500/30 text-xs space-y-2 animate-in fade-in">
            <div className="text-cyan-400 font-bold font-mono uppercase flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              Uitgewerkte Examenoplossing & Fysische Verklaring
            </div>
            <p className="text-slate-300 leading-relaxed">
              {q.detailedSolution}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
