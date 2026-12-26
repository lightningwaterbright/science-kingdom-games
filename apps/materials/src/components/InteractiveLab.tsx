import React, { useState, useMemo } from 'react';
import { 
  Activity, 
  GitFork, 
  Boxes, 
  Layers, 
  ShieldAlert, 
  Play, 
  RotateCcw, 
  Info,
  Sparkles
} from 'lucide-react';

export const InteractiveLab: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'tensile' | 'fec' | 'crystal' | 'composite' | 'notch'>('tensile');

  // --- 1. TENSILE TEST MACHINE STATE ---
  const materials = {
    steel: {
      name: 'Constructiestaal (S355)',
      E: 210, // GPa
      Rp02: 355, // MPa
      Rm: 520, // MPa
      eps_u: 0.16, // strain at UTS
      eps_br: 0.24, // strain at fracture
      K: 850,
      n: 0.18,
      color: '#38bdf8'
    },
    aluminum: {
      name: 'Vliegtuig-Aluminium (7075-T6)',
      E: 72,
      Rp02: 505,
      Rm: 570,
      eps_u: 0.09,
      eps_br: 0.13,
      K: 820,
      n: 0.11,
      color: '#a855f7'
    },
    polymer: {
      name: 'Polyethyleen (HDPE)',
      E: 1.2,
      Rp02: 25,
      Rm: 32,
      eps_u: 0.22,
      eps_br: 0.65,
      K: 55,
      n: 0.35,
      color: '#22c55e'
    }
  };

  const [selectedMaterialKey, setSelectedMaterialKey] = useState<keyof typeof materials>('steel');
  const [tensileStrain, setTensileStrain] = useState<number>(0);
  const [isPulling, setIsPulling] = useState<boolean>(false);

  const curMat = materials[selectedMaterialKey];

  // Stress calculation based on strain
  const calculateStress = (eps: number, mat: typeof curMat) => {
    const eps_el = mat.Rp02 / (mat.E * 1000);
    if (eps <= eps_el) {
      return eps * mat.E * 1000;
    }
    if (eps <= mat.eps_u) {
      const plasticRatio = (eps - eps_el) / (mat.eps_u - eps_el);
      return mat.Rp02 + (mat.Rm - mat.Rp02) * Math.sin(plasticRatio * (Math.PI / 2));
    }
    if (eps <= mat.eps_br) {
      const neckRatio = (eps - mat.eps_u) / (mat.eps_br - mat.eps_u);
      return mat.Rm - (mat.Rm * 0.22) * (neckRatio * neckRatio);
    }
    return 0; // broken
  };

  const currentStress = calculateStress(tensileStrain, curMat);
  const isNecked = tensileStrain >= curMat.eps_u && tensileStrain < curMat.eps_br;
  const isBroken = tensileStrain >= curMat.eps_br;

  // Auto-pull animation
  React.useEffect(() => {
    let animId: number;
    if (isPulling) {
      animId = window.setInterval(() => {
        setTensileStrain((prev) => {
          const next = prev + 0.003;
          if (next >= curMat.eps_br) {
            setIsPulling(false);
            return curMat.eps_br;
          }
          return next;
        });
      }, 50);
    }
    return () => clearInterval(animId);
  }, [isPulling, curMat]);

  // --- 2. FE-C PHASE DIAGRAM STATE ---
  const [feCarbon, setFeCarbon] = useState<number>(0.4); // wt% C
  const [feTemp, setFeTemp] = useState<number>(850); // °C

  const fePhaseInfo = useMemo(() => {
    const c = feCarbon;
    const t = feTemp;

    let phaseName = '';
    let microDesc = '';
    let phaseFractionCalc = '';

    if (t > 1538) {
      phaseName = 'Vloeistof (L)';
      microDesc = 'Volledig gesmolten homogene vloeistoffase.';
      phaseFractionCalc = '100% Vloeibaar ijzer met opgeloste koolstof';
    } else if (t > 912 && t < 1394 && c < 2.14) {
      phaseName = 'Austeniet (γ, KVG)';
      microDesc = 'Enkelfasig KVG (FCC) kristalrooster. Hoge oplosbaarheid van koolstof tot maximaal 2.14 gew% bij 1147°C.';
      phaseFractionCalc = '100% γ-Austeniet (FCC)';
    } else if (t > 727 && t <= 912 && c < 0.76) {
      phaseName = 'Ferriet (α) + Austeniet (γ)';
      const cAlpha = 0.022;
      const cGamma = 0.76;
      const wAlpha = Math.max(0, Math.min(1, (cGamma - c) / (cGamma - cAlpha)));
      const wGamma = 1 - wAlpha;
      microDesc = `Tweefasig gebied. Primair α-ferriet korrels groeien in een matrix van γ-austeniet.`;
      phaseFractionCalc = `Hefboomregel: W_α = (${cGamma} - ${c.toFixed(2)}) / (${cGamma} - ${cAlpha}) = ${(wAlpha * 100).toFixed(1)}% ferriet, W_γ = ${(wGamma * 100).toFixed(1)}% austeniet.`;
    } else if (t <= 727 && c < 0.76) {
      phaseName = 'Hypo-eutectoïd Staal: Pro-eutectoïd Ferriet (α) + Perliet (α + Fe₃C)';
      const wProAlpha = Math.max(0, Math.min(1, (0.76 - c) / (0.76 - 0.022)));
      const wPearlite = 1 - wProAlpha;
      microDesc = `Lichtgekleurde ferrietkorrels omringd door donker gestreept perliet (fijn lamellair mengsel van ferriet en cementiet).`;
      phaseFractionCalc = `Pro-eutectoïd α = ${(wProAlpha * 100).toFixed(1)}% | Eutectoïd Perliet = ${(wPearlite * 100).toFixed(1)}%`;
    } else if (t <= 727 && Math.abs(c - 0.76) < 0.04) {
      phaseName = 'Eutectoïd Staal (100% Perliet)';
      microDesc = 'Exact bij 0.76% C transformeert austeniet volledig isothermisch naar perliet: afwisselende lamellen van zacht ferriet (α) en hard, bros cementiet (Fe₃C).';
      phaseFractionCalc = '100% Lamellair Perliet (88.5% α-fase + 11.5% Fe₃C-fase)';
    } else if (t <= 727 && c > 0.76 && c <= 2.14) {
      phaseName = 'Hyper-eutectoïd Staal: Pro-eutectoïd Cementiet (Fe₃C) + Perliet';
      const wCem = (c - 0.76) / (6.67 - 0.76);
      const wPerl = 1 - wCem;
      microDesc = 'Broze cementietnetwerken langs de oorspronkelijke austenietkorrelgrenzen, omgeven door perlietkolonies.';
      phaseFractionCalc = `Pro-eutectoïd Fe₃C = ${(wCem * 100).toFixed(1)}% | Perliet = ${(wPerl * 100).toFixed(1)}%`;
    } else {
      phaseName = 'Gietijzerdomein / Hoog-koolstof mengsel';
      microDesc = 'Gebied met ledeburiet, austeniet en primair cementiet.';
      phaseFractionCalc = 'Tweefasig / Eutectisch mengsel';
    }

    return { phaseName, microDesc, phaseFractionCalc };
  }, [feCarbon, feTemp]);

  // --- 3. CRYSTAL LATTICE STATE ---
  const [crystalType, setCrystalType] = useState<'KVG' | 'KRG' | 'HDP'>('KVG');
  const [millerH, setMillerH] = useState<number>(1);
  const [millerK, setMillerK] = useState<number>(1);
  const [millerL, setMillerL] = useState<number>(1);

  // --- 4. COMPOSITE CALCULATOR STATE ---
  const [compVf, setCompVf] = useState<number>(0.6); // 60% fibers
  const [compEf, setCompEf] = useState<number>(230); // Carbon fiber GPa
  const [compEm, setCompEm] = useState<number>(3.5); // Epoxy matrix GPa

  const compLongitudinal = compVf * compEf + (1 - compVf) * compEm;
  const compTransverse = 1 / ((compVf / compEf) + ((1 - compVf) / compEm));

  // --- 5. NOTCH STRESS CONCENTRATION STATE ---
  const [notchA, setNotchA] = useState<number>(5); // mm
  const [notchRho, setNotchRho] = useState<number>(0.5); // mm
  const [notchSigma0, setNotchSigma0] = useState<number>(150); // MPa

  const notchKt = 1 + 2 * Math.sqrt(notchA / notchRho);
  const notchSigmaMax = notchKt * notchSigma0;

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-2xl backdrop-blur-md">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-5 mb-6">
        <div>
          <div className="flex items-center gap-2 text-cyan-400 text-xs font-mono uppercase tracking-wider mb-1">
            <Sparkles className="w-4 h-4 animate-spin text-cyan-400" />
            Station Chronos • Virtueel Ingenieurslaboratorium
          </div>
          <h2 className="text-2xl font-black text-white">Interactieve Materiaalsimulatoren</h2>
          <p className="text-slate-400 text-sm">
            Onderzoek trekcurves, het Fe-C fasediagram met hefboomregel, kristalroosters, mengregels en spanningskerven.
          </p>
        </div>

        {/* Tab Buttons */}
        <div className="flex flex-wrap gap-2 bg-slate-950/80 p-1.5 rounded-xl border border-slate-800">
          <button
            onClick={() => setActiveTab('tensile')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'tensile'
                ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            Trekbank
          </button>
          <button
            onClick={() => setActiveTab('fec')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'fec'
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <GitFork className="w-3.5 h-3.5" />
            Fe-C Fasediagram
          </button>
          <button
            onClick={() => setActiveTab('crystal')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'crystal'
                ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Boxes className="w-3.5 h-3.5" />
            Kristal & Miller
          </button>
          <button
            onClick={() => setActiveTab('composite')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'composite'
                ? 'bg-indigo-500 text-white shadow-md shadow-indigo-500/20'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            Composiet Voigt/Reuss
          </button>
          <button
            onClick={() => setActiveTab('notch')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'notch'
                ? 'bg-rose-500 text-white shadow-md shadow-rose-500/20'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            Kerfwerking Kt
          </button>
        </div>
      </div>

      {/* TAB 1: TENSILE TEST MACHINE */}
      {activeTab === 'tensile' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Controls column */}
          <div className="lg:col-span-4 space-y-5 bg-slate-950/60 p-5 rounded-xl border border-slate-800">
            <div>
              <label className="text-xs font-mono uppercase text-slate-400 block mb-2">Selecteer Proefstaaf Materiaal</label>
              <div className="grid grid-cols-1 gap-2">
                {(Object.keys(materials) as (keyof typeof materials)[]).map((mKey) => (
                  <button
                    key={mKey}
                    onClick={() => {
                      setSelectedMaterialKey(mKey);
                      setTensileStrain(0);
                      setIsPulling(false);
                    }}
                    className={`flex items-center justify-between p-2.5 rounded-lg border text-left text-sm transition-all ${
                      selectedMaterialKey === mKey
                        ? 'border-cyan-500 bg-cyan-950/30 text-cyan-300'
                        : 'border-slate-800 bg-slate-900/40 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    <span className="font-semibold">{materials[mKey].name}</span>
                    <span className="text-xs font-mono text-slate-500">E = {materials[mKey].E} GPa</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Specimen properties */}
            <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-800 text-xs space-y-1.5">
              <div className="flex justify-between text-slate-400">
                <span>E-modulus (stijfheid):</span>
                <span className="text-white font-mono font-bold">{curMat.E} GPa</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Vloeigrens (Rp0.2):</span>
                <span className="text-white font-mono font-bold">{curMat.Rp02} MPa</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Treksterkte (Rm / UTS):</span>
                <span className="text-white font-mono font-bold">{curMat.Rm} MPa</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Verstevigingsexponent n:</span>
                <span className="text-amber-400 font-mono font-bold">{curMat.n}</span>
              </div>
            </div>

            {/* Extension Controls */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono uppercase text-slate-300">Toegepaste Rek εeng:</span>
                <span className="text-sm font-mono font-bold text-cyan-400">
                  {(tensileStrain * 100).toFixed(1)}% ({(tensileStrain).toFixed(4)})
                </span>
              </div>
              <input
                type="range"
                min="0"
                max={curMat.eps_br}
                step="0.001"
                value={tensileStrain}
                onChange={(e) => setTensileStrain(parseFloat(e.target.value))}
                className="w-full accent-cyan-500 cursor-pointer"
              />
              <div className="flex gap-2">
                <button
                  onClick={() => setIsPulling(!isPulling)}
                  className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-lg font-bold text-xs transition-all ${
                    isPulling
                      ? 'bg-rose-500 hover:bg-rose-600 text-white'
                      : 'bg-cyan-500 hover:bg-cyan-400 text-slate-950'
                  }`}
                >
                  <Play className={`w-3.5 h-3.5 ${isPulling ? 'rotate-90' : ''}`} />
                  {isPulling ? 'Stop Trekproef' : 'Start Automatische Trekproef'}
                </button>
                <button
                  onClick={() => {
                    setIsPulling(false);
                    setTensileStrain(0);
                  }}
                  className="px-3 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs"
                  title="Reset proefstaaf"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Specimen Visual Representation */}
            <div className="pt-2">
              <div className="text-xs font-mono text-slate-400 mb-2 flex items-center justify-between">
                <span>Visuele Proefstaaf Vervorming</span>
                {isBroken && <span className="text-rose-400 font-bold">GEBROKEN!</span>}
                {isNecked && <span className="text-amber-400 font-bold">INSNOERING (NECKING)</span>}
              </div>
              <div className="h-20 bg-slate-950 rounded-xl border border-slate-800 flex items-center justify-center relative overflow-hidden px-6">
                {/* Clamps */}
                <div className="absolute left-2 top-2 bottom-2 w-4 bg-slate-700 rounded border border-slate-600 flex items-center justify-center text-[10px] text-slate-400 font-mono">
                  L
                </div>
                <div className="absolute right-2 top-2 bottom-2 w-4 bg-slate-700 rounded border border-slate-600 flex items-center justify-center text-[10px] text-slate-400 font-mono">
                  R
                </div>

                {/* Animated Specimen Bar */}
                {isBroken ? (
                  <div className="flex items-center w-3/4 justify-between">
                    <div className="h-6 w-5/12 bg-slate-400 rounded-l border-r-2 border-rose-500" />
                    <span className="text-xs font-mono text-rose-400 font-bold">BREUK</span>
                    <div className="h-6 w-5/12 bg-slate-400 rounded-r border-l-2 border-rose-500" />
                  </div>
                ) : (
                  <svg className="w-4/5 h-10" viewBox="0 0 200 40">
                    <path
                      d={
                        isNecked
                          ? 'M 10 10 L 80 10 Q 100 16 120 10 L 190 10 L 190 30 L 120 30 Q 100 24 80 30 L 10 30 Z'
                          : 'M 10 12 L 190 12 L 190 28 L 10 28 Z'
                      }
                      fill={curMat.color}
                      opacity={0.85}
                    />
                  </svg>
                )}
              </div>
            </div>
          </div>

          {/* Graph Column */}
          <div className="lg:col-span-8 bg-slate-950/60 p-5 rounded-xl border border-slate-800 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="text-sm font-bold text-white flex items-center gap-2">
                  <Activity className="w-4 h-4 text-cyan-400" />
                  Trekcurve: Spanning σeng [MPa] vs. Rek εeng [-]
                </div>
                <div className="text-xs font-mono text-slate-400">
                  Huidige Spanning:{' '}
                  <span className="text-cyan-400 font-bold font-mono text-base">
                    {currentStress.toFixed(1)} MPa
                  </span>
                </div>
              </div>

              {/* Interactive SVG Tensile Curve */}
              <div className="w-full h-64 bg-slate-900/50 rounded-xl border border-slate-800/80 p-3 relative">
                <svg className="w-full h-full overflow-visible" viewBox="0 0 500 200">
                  {/* Grid lines */}
                  <line x1="40" y1="20" x2="40" y2="180" stroke="#334155" strokeWidth="1.5" />
                  <line x1="40" y1="180" x2="480" y2="180" stroke="#334155" strokeWidth="1.5" />

                  {/* Axis labels */}
                  <text x="20" y="25" fill="#94a3b8" fontSize="10" fontFamily="monospace">σ [MPa]</text>
                  <text x="440" y="195" fill="#94a3b8" fontSize="10" fontFamily="monospace">ε [-]</text>

                  {/* Static reference curve for selected material */}
                  {(() => {
                    const points: string[] = [];
                    const maxEps = curMat.eps_br;
                    const maxSigma = curMat.Rm * 1.15;

                    for (let s = 0; s <= maxEps; s += maxEps / 100) {
                      const sig = calculateStress(s, curMat);
                      const px = 40 + (s / maxEps) * 420;
                      const py = 180 - (sig / maxSigma) * 155;
                      points.push(`${px},${py}`);
                    }
                    return (
                      <polyline
                        fill="none"
                        stroke="#475569"
                        strokeWidth="2"
                        strokeDasharray="4 4"
                        points={points.join(' ')}
                      />
                    );
                  })()}

                  {/* Active curve up to current strain */}
                  {(() => {
                    const points: string[] = [];
                    const maxEps = curMat.eps_br;
                    const maxSigma = curMat.Rm * 1.15;

                    for (let s = 0; s <= Math.min(tensileStrain, maxEps); s += maxEps / 100) {
                      const sig = calculateStress(s, curMat);
                      const px = 40 + (s / maxEps) * 420;
                      const py = 180 - (sig / maxSigma) * 155;
                      points.push(`${px},${py}`);
                    }

                    if (points.length > 0) {
                      const currentPx = 40 + (tensileStrain / maxEps) * 420;
                      const currentPy = 180 - (currentStress / maxSigma) * 155;
                      return (
                        <>
                          <polyline
                            fill="none"
                            stroke={curMat.color}
                            strokeWidth="3.5"
                            points={points.join(' ')}
                          />
                          <circle cx={currentPx} cy={currentPy} r="5" fill="#38bdf8" stroke="#ffffff" strokeWidth="2" />
                        </>
                      );
                    }
                    return null;
                  })()}

                  {/* Key points markers */}
                  {(() => {
                    const maxEps = curMat.eps_br;
                    const maxSigma = curMat.Rm * 1.15;

                    const utsX = 40 + (curMat.eps_u / maxEps) * 420;
                    const utsY = 180 - (curMat.Rm / maxSigma) * 155;

                    return (
                      <g>
                        <circle cx={utsX} cy={utsY} r="3.5" fill="#f59e0b" />
                        <text x={utsX - 25} y={utsY - 10} fill="#f59e0b" fontSize="9" fontFamily="monospace">
                          Rm (Treksterkte)
                        </text>
                      </g>
                    );
                  })()}
                </svg>
              </div>
            </div>

            {/* Engineering Insights */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-slate-800 text-xs">
              <div className="bg-slate-900/60 p-2.5 rounded-lg border border-slate-800">
                <span className="text-slate-400 block mb-0.5">Elastische Energie (Resiliëntie):</span>
                <span className="font-mono text-cyan-300 font-bold">
                  {((curMat.Rp02 * curMat.Rp02) / (2 * curMat.E * 1000)).toFixed(2)} MJ/m³
                </span>
              </div>
              <div className="bg-slate-900/60 p-2.5 rounded-lg border border-slate-800">
                <span className="text-slate-400 block mb-0.5">Considère Insnoeringspunt:</span>
                <span className="font-mono text-amber-300 font-bold">
                  εtrue,u = n = {curMat.n}
                </span>
              </div>
              <div className="bg-slate-900/60 p-2.5 rounded-lg border border-slate-800">
                <span className="text-slate-400 block mb-0.5">Vervormingsregime:</span>
                <span className="font-mono text-emerald-300 font-bold">
                  {tensileStrain < curMat.Rp02 / (curMat.E * 1000)
                    ? 'Lineair Elastisch (Hooke)'
                    : isBroken
                    ? 'Gebroken'
                    : isNecked
                    ? 'Plastisch met Insnoering'
                    : 'Uniform Plastisch (Rekversteviging)'}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: FE-C PHASE DIAGRAM & LEVER RULE */}
      {activeTab === 'fec' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 space-y-4 bg-slate-950/60 p-5 rounded-xl border border-slate-800">
            <h3 className="text-sm font-bold text-amber-400 flex items-center gap-2">
              <GitFork className="w-4 h-4" />
              Samenstelling & Temperatuur
            </h3>

            <div>
              <div className="flex justify-between text-xs font-mono mb-1">
                <span className="text-slate-400">Koolstofgehalte C0:</span>
                <span className="text-amber-400 font-bold">{feCarbon.toFixed(2)} gew% C</span>
              </div>
              <input
                type="range"
                min="0.02"
                max="2.14"
                step="0.02"
                value={feCarbon}
                onChange={(e) => setFeCarbon(parseFloat(e.target.value))}
                className="w-full accent-amber-500 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-500 font-mono mt-0.5">
                <span>0.02% (Ferriet)</span>
                <span className="text-amber-300 font-bold">0.76% (Eutectoïd)</span>
                <span>2.14% (Max staal)</span>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-mono mb-1">
                <span className="text-slate-400">Temperatuur T:</span>
                <span className="text-amber-400 font-bold">{feTemp} °C</span>
              </div>
              <input
                type="range"
                min="500"
                max="1200"
                step="10"
                value={feTemp}
                onChange={(e) => setFeTemp(parseInt(e.target.value))}
                className="w-full accent-amber-500 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-500 font-mono mt-0.5">
                <span>500°C</span>
                <span className="text-amber-300 font-bold">727°C (A1 lijn)</span>
                <span>1200°C</span>
              </div>
            </div>

            {/* Quick Presets */}
            <div className="pt-1">
              <span className="text-xs font-mono text-slate-400 block mb-2">Examen Presets:</span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => { setFeCarbon(0.40); setFeTemp(800); }}
                  className="p-2 bg-slate-900 border border-slate-800 hover:border-amber-500/50 rounded-lg text-xs text-slate-300 text-left"
                >
                  <div className="font-bold text-white">0.40% C @ 800°C</div>
                  <div className="text-[10px] text-slate-400">α + γ tweefasig</div>
                </button>
                <button
                  onClick={() => { setFeCarbon(0.76); setFeTemp(700); }}
                  className="p-2 bg-slate-900 border border-slate-800 hover:border-amber-500/50 rounded-lg text-xs text-slate-300 text-left"
                >
                  <div className="font-bold text-white">0.76% C @ 700°C</div>
                  <div className="text-[10px] text-slate-400">100% Perliet</div>
                </button>
                <button
                  onClick={() => { setFeCarbon(0.20); setFeTemp(600); }}
                  className="p-2 bg-slate-900 border border-slate-800 hover:border-amber-500/50 rounded-lg text-xs text-slate-300 text-left"
                >
                  <div className="font-bold text-white">0.20% C @ 600°C</div>
                  <div className="text-[10px] text-slate-400">Veel ferriet + weinig perliet</div>
                </button>
                <button
                  onClick={() => { setFeCarbon(1.20); setFeTemp(650); }}
                  className="p-2 bg-slate-900 border border-slate-800 hover:border-amber-500/50 rounded-lg text-xs text-slate-300 text-left"
                >
                  <div className="font-bold text-white">1.20% C @ 650°C</div>
                  <div className="text-[10px] text-slate-400">Hypereutectoïd (Fe3C netwerk)</div>
                </button>
              </div>
            </div>

            {/* Results Card */}
            <div className="bg-slate-900/80 p-4 rounded-xl border border-amber-500/30 space-y-2">
              <div className="text-xs font-mono uppercase text-amber-400 font-bold">
                Actieve Microstructuur & Fases
              </div>
              <div className="text-sm font-bold text-white">{fePhaseInfo.phaseName}</div>
              <p className="text-xs text-slate-300 leading-relaxed">{fePhaseInfo.microDesc}</p>
              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 font-mono text-xs text-cyan-300 mt-2">
                {fePhaseInfo.phaseFractionCalc}
              </div>
            </div>
          </div>

          {/* Diagram Schematic Visualizer */}
          <div className="lg:col-span-7 bg-slate-950/60 p-5 rounded-xl border border-slate-800 flex flex-col justify-between">
            <div>
              <div className="text-sm font-bold text-white mb-2 flex items-center justify-between">
                <span>Vereenvoudigd Fe-Fe₃C Evenwichtsdiagram</span>
                <span className="text-xs font-mono text-slate-400">Staalregio (0 - 2.14% C)</span>
              </div>

              <div className="w-full h-72 bg-slate-900/50 rounded-xl border border-slate-800 p-3 relative">
                <svg className="w-full h-full" viewBox="0 0 500 240">
                  {/* Axes */}
                  <line x1="50" y1="20" x2="50" y2="210" stroke="#475569" strokeWidth="1.5" />
                  <line x1="50" y1="210" x2="480" y2="210" stroke="#475569" strokeWidth="1.5" />

                  {/* Y Axis labels (Temperature) */}
                  <text x="15" y="212" fill="#94a3b8" fontSize="9" fontFamily="monospace">500°C</text>
                  <text x="15" y="152" fill="#f59e0b" fontSize="9" fontFamily="monospace">727°C</text>
                  <text x="15" y="98" fill="#94a3b8" fontSize="9" fontFamily="monospace">912°C</text>
                  <text x="10" y="28" fill="#94a3b8" fontSize="9" fontFamily="monospace">1200°C</text>

                  {/* X Axis labels (Carbon wt%) */}
                  <text x="50" y="225" fill="#94a3b8" fontSize="9" fontFamily="monospace">0%</text>
                  <text x="200" y="225" fill="#f59e0b" fontSize="9" fontFamily="monospace">0.76% C (Eutectoïd)</text>
                  <text x="440" y="225" fill="#94a3b8" fontSize="9" fontFamily="monospace">2.14% C</text>

                  {/* Phase Boundaries */}
                  {/* Eutectoid A1 Horizontal Line at 727°C */}
                  <line x1="50" y1="150" x2="480" y2="150" stroke="#f59e0b" strokeWidth="2" strokeDasharray="3 3" />

                  {/* A3 Line: from 912°C (0% C) down to 727°C (0.76% C) */}
                  <line x1="50" y1="95" x2="202" y2="150" stroke="#38bdf8" strokeWidth="2" />

                  {/* Acm Line: from 727°C (0.76% C) up to 1147°C (2.14% C) */}
                  <line x1="202" y1="150" x2="480" y2="40" stroke="#a855f7" strokeWidth="2" />

                  {/* Phase Region Text */}
                  <text x="240" y="100" fill="#a855f7" fontSize="12" fontWeight="bold">γ (Austeniet)</text>
                  <text x="80" y="130" fill="#38bdf8" fontSize="10">α + γ</text>
                  <text x="320" y="130" fill="#e2e8f0" fontSize="10">γ + Fe₃C</text>
                  <text x="100" y="180" fill="#10b981" fontSize="11" fontWeight="bold">α + Perliet</text>
                  <text x="280" y="180" fill="#f59e0b" fontSize="11" fontWeight="bold">Perliet + Fe₃C</text>

                  {/* User marker dot */}
                  {(() => {
                    const cx = 50 + (feCarbon / 2.14) * 420;
                    const cy = 210 - ((feTemp - 500) / 700) * 180;
                    return (
                      <g>
                        <line x1="50" y1={cy} x2={cx} y2={cy} stroke="#f43f5e" strokeWidth="1" strokeDasharray="2 2" />
                        <line x1={cx} y1="210" x2={cx} y2={cy} stroke="#f43f5e" strokeWidth="1" strokeDasharray="2 2" />
                        <circle cx={cx} cy={cy} r="6" fill="#f43f5e" stroke="#ffffff" strokeWidth="2" />
                      </g>
                    );
                  })()}
                </svg>
              </div>
            </div>

            <div className="mt-4 p-3 bg-slate-900/60 rounded-lg border border-slate-800 text-xs text-slate-400 flex items-start gap-2">
              <Info className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
              <span>
                <strong>Examentip:</strong> Bij langzame evenwichtsafkoeling van hypoeutectoïd staal (bv. 0.4% C) vormt zich eerst pro-eutectoïd ferriet langs de korrelgrenzen. Zodra de resterende austeniet 727°C en 0.76% C bereikt, transformeert die restantfase isothermisch naar lamellair perliet!
              </span>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: CRYSTAL LATTICE & MILLER INDICES */}
      {activeTab === 'crystal' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 space-y-4 bg-slate-950/60 p-5 rounded-xl border border-slate-800">
            <h3 className="text-sm font-bold text-emerald-400 flex items-center gap-2">
              <Boxes className="w-4 h-4" />
              Roosterselectie & Miller Vlak (h k l)
            </h3>

            <div className="grid grid-cols-3 gap-2">
              {(['KVG', 'KRG', 'HDP'] as const).map((type) => (
                <button
                  key={type}
                  onClick={() => setCrystalType(type)}
                  className={`p-2.5 rounded-lg border text-center text-xs font-bold transition-all ${
                    crystalType === type
                      ? 'border-emerald-500 bg-emerald-950/40 text-emerald-300 shadow'
                      : 'border-slate-800 bg-slate-900/40 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  {type === 'KVG' ? 'KVG (FCC)' : type === 'KRG' ? 'KRG (BCC)' : 'HDP (HCP)'}
                </button>
              ))}
            </div>

            {/* Lattice properties */}
            <div className="bg-slate-900/80 p-3.5 rounded-xl border border-slate-800 text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-400">Atomaire Pakkingsfactor (APF):</span>
                <span className="text-emerald-400 font-mono font-bold">
                  {crystalType === 'KVG' || crystalType === 'HDP' ? '0.74 (Dichtste stapeling)' : '0.68'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Coördinatiegetal (CN):</span>
                <span className="text-white font-mono font-bold">
                  {crystalType === 'KVG' || crystalType === 'HDP' ? '12 buuratomen' : '8 buuratomen'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Roosterconstante vs. Straal:</span>
                <span className="text-white font-mono font-bold">
                  {crystalType === 'KVG'
                    ? 'a√2 = 4R'
                    : crystalType === 'KRG'
                    ? 'a√3 = 4R'
                    : 'c/a = 1.633 (ideaal)'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Voorbeeldmetalen:</span>
                <span className="text-cyan-300 font-mono font-bold">
                  {crystalType === 'KVG' ? 'Cu, Al, Ni, γ-Fe' : crystalType === 'KRG' ? 'α-Fe, Cr, Mo, W' : 'Ti, Mg, Zn'}
                </span>
              </div>
            </div>

            {/* Miller Indices Configurator */}
            <div className="pt-2">
              <span className="text-xs font-mono uppercase text-slate-400 block mb-2">
                Configureer Miller-vlak ({millerH} {millerK} {millerL})
              </span>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-[10px] font-mono text-slate-500 block mb-1">h-as (x):</label>
                  <input
                    type="number"
                    min="0"
                    max="2"
                    value={millerH}
                    onChange={(e) => setMillerH(parseInt(e.target.value) || 0)}
                    className="w-full bg-slate-900 border border-slate-700 rounded p-1.5 text-center text-sm font-mono text-white"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-mono text-slate-500 block mb-1">k-as (y):</label>
                  <input
                    type="number"
                    min="0"
                    max="2"
                    value={millerK}
                    onChange={(e) => setMillerK(parseInt(e.target.value) || 0)}
                    className="w-full bg-slate-900 border border-slate-700 rounded p-1.5 text-center text-sm font-mono text-white"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-mono text-slate-500 block mb-1">l-as (z):</label>
                  <input
                    type="number"
                    min="0"
                    max="2"
                    value={millerL}
                    onChange={(e) => setMillerL(parseInt(e.target.value) || 0)}
                    className="w-full bg-slate-900 border border-slate-700 rounded p-1.5 text-center text-sm font-mono text-white"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* 3D Isometric Unit Cell Canvas / Schematic */}
          <div className="lg:col-span-7 bg-slate-950/60 p-5 rounded-xl border border-slate-800 flex flex-col justify-between">
            <div>
              <div className="text-sm font-bold text-white mb-2 flex items-center justify-between">
                <span>Isometrische Eenheidscel Visualisatie</span>
                <span className="text-xs font-mono text-emerald-400">Vlak ({millerH} {millerK} {millerL})</span>
              </div>

              <div className="w-full h-64 bg-slate-900/50 rounded-xl border border-slate-800 p-4 flex items-center justify-center">
                <svg className="w-64 h-64" viewBox="0 0 200 200">
                  {/* Cube edges in isometric projection */}
                  {/* Base vertices: A=(100,160), B=(150,135), C=(100,110), D=(50,135) */}
                  {/* Top vertices: A'=(100,100), B'=(150,75), C'=(100,50), D'=(50,75) */}

                  {/* Back edges */}
                  <line x1="100" y1="110" x2="150" y2="135" stroke="#334155" strokeWidth="1.5" strokeDasharray="3 3" />
                  <line x1="100" y1="110" x2="50" y2="135" stroke="#334155" strokeWidth="1.5" strokeDasharray="3 3" />
                  <line x1="100" y1="110" x2="100" y2="50" stroke="#334155" strokeWidth="1.5" strokeDasharray="3 3" />

                  {/* Highlighted Plane (e.g. 1 1 1 plane triangular polygon) */}
                  {millerH === 1 && millerK === 1 && millerL === 1 && (
                    <polygon
                      points="100,160 150,75 50,75"
                      fill="#10b981"
                      fillOpacity="0.35"
                      stroke="#10b981"
                      strokeWidth="2"
                    />
                  )}
                  {millerH === 1 && millerK === 0 && millerL === 0 && (
                    <polygon
                      points="100,160 150,135 150,75 100,100"
                      fill="#10b981"
                      fillOpacity="0.3"
                      stroke="#10b981"
                      strokeWidth="2"
                    />
                  )}
                  {millerH === 1 && millerK === 1 && millerL === 0 && (
                    <polygon
                      points="50,135 150,135 150,75 50,75"
                      fill="#10b981"
                      fillOpacity="0.3"
                      stroke="#10b981"
                      strokeWidth="2"
                    />
                  )}

                  {/* Front cube edges */}
                  <line x1="100" y1="160" x2="150" y2="135" stroke="#64748b" strokeWidth="2" />
                  <line x1="100" y1="160" x2="50" y2="135" stroke="#64748b" strokeWidth="2" />
                  <line x1="100" y1="160" x2="100" y2="100" stroke="#64748b" strokeWidth="2" />

                  <line x1="150" y1="135" x2="150" y2="75" stroke="#64748b" strokeWidth="2" />
                  <line x1="50" y1="135" x2="50" y2="75" stroke="#64748b" strokeWidth="2" />

                  <line x1="100" y1="100" x2="150" y2="75" stroke="#64748b" strokeWidth="2" />
                  <line x1="100" y1="100" x2="50" y2="75" stroke="#64748b" strokeWidth="2" />
                  <line x1="150" y1="75" x2="100" y2="50" stroke="#64748b" strokeWidth="2" />
                  <line x1="50" y1="75" x2="100" y2="50" stroke="#64748b" strokeWidth="2" />

                  {/* Corner Atoms */}
                  {[
                    [100, 160], [150, 135], [50, 135], [100, 110],
                    [100, 100], [150, 75], [50, 75], [100, 50]
                  ].map(([x, y], idx) => (
                    <circle key={idx} cx={x} cy={y} r="5" fill="#38bdf8" stroke="#0f172a" strokeWidth="1.5" />
                  ))}

                  {/* Center Atom for KRG (BCC) */}
                  {crystalType === 'KRG' && (
                    <circle cx="100" cy="105" r="7" fill="#f59e0b" stroke="#ffffff" strokeWidth="2" />
                  )}

                  {/* Face Atoms for KVG (FCC) */}
                  {crystalType === 'KVG' && (
                    <>
                      <circle cx="125" cy="117" r="6" fill="#10b981" />
                      <circle cx="75" cy="117" r="6" fill="#10b981" />
                      <circle cx="100" cy="130" r="6" fill="#10b981" />
                      <circle cx="100" cy="75" r="6" fill="#10b981" />
                    </>
                  )}
                </svg>
              </div>
            </div>

            <div className="mt-4 p-3 bg-slate-900/60 rounded-lg border border-slate-800 text-xs text-slate-300">
              <strong>Miller Regel:</strong> Vlakken (h k l) worden gevonden door de reciproke waarden van de snijpunten met de x-, y- en z-assen te nemen en te vereenvoudigen tot de kleinste gehele getallen. Vlakken evenwijdig aan een as hebben snijpunt ∞ en dus index 0!
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: COMPOSITE VOIGT VS REUSS */}
      {activeTab === 'composite' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 space-y-4 bg-slate-950/60 p-5 rounded-xl border border-slate-800">
            <h3 className="text-sm font-bold text-indigo-400 flex items-center gap-2">
              <Layers className="w-4 h-4" />
              UD-Composiet Parameters
            </h3>

            <div>
              <div className="flex justify-between text-xs font-mono mb-1">
                <span className="text-slate-400">Vezelvolumefractie (Vf):</span>
                <span className="text-indigo-400 font-bold">{(compVf * 100).toFixed(0)}%</span>
              </div>
              <input
                type="range"
                min="0.1"
                max="0.8"
                step="0.05"
                value={compVf}
                onChange={(e) => setCompVf(parseFloat(e.target.value))}
                className="w-full accent-indigo-500 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-mono mb-1">
                <span className="text-slate-400">Vezel E-modulus (Ef):</span>
                <span className="text-white font-bold">{compEf} GPa</span>
              </div>
              <input
                type="range"
                min="50"
                max="400"
                step="10"
                value={compEf}
                onChange={(e) => setCompEf(parseFloat(e.target.value))}
                className="w-full accent-indigo-500 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-mono mb-1">
                <span className="text-slate-400">Matrix E-modulus (Em):</span>
                <span className="text-white font-bold">{compEm} GPa</span>
              </div>
              <input
                type="range"
                min="1"
                max="10"
                step="0.5"
                value={compEm}
                onChange={(e) => setCompEm(parseFloat(e.target.value))}
                className="w-full accent-indigo-500 cursor-pointer"
              />
            </div>

            <div className="bg-slate-900/80 p-4 rounded-xl border border-indigo-500/30 space-y-2 text-xs">
              <div className="text-indigo-400 font-mono font-bold uppercase">Anisotropie-resultaten</div>
              <div className="flex justify-between text-slate-300">
                <span>Longitudinaal E∥ (Voigt, Iso-rek):</span>
                <span className="font-mono font-bold text-emerald-400">{compLongitudinal.toFixed(1)} GPa</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Transversaal E⊥ (Reuss, Iso-spanning):</span>
                <span className="font-mono font-bold text-amber-400">{compTransverse.toFixed(1)} GPa</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Anisotropieverhouding (E∥ / E⊥):</span>
                <span className="font-mono font-bold text-cyan-400">
                  {(compLongitudinal / compTransverse).toFixed(1)}× stijver!
                </span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 bg-slate-950/60 p-5 rounded-xl border border-slate-800 flex flex-col justify-between">
            <div>
              <div className="text-sm font-bold text-white mb-4">Vergelijking Stijfheid: Voigt vs. Reuss</div>

              {/* Bar Comparison */}
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-xs font-mono mb-1">
                    <span className="text-emerald-400 font-bold">E∥ Longitudinaal (Vezelrichting / Iso-rek):</span>
                    <span className="text-emerald-400 font-bold">{compLongitudinal.toFixed(1)} GPa</span>
                  </div>
                  <div className="w-full h-8 bg-slate-900 rounded-lg overflow-hidden border border-slate-800">
                    <div
                      className="h-full bg-gradient-to-r from-emerald-500 to-cyan-500 rounded-lg transition-all"
                      style={{ width: `${Math.min(100, (compLongitudinal / 400) * 100)}%` }}
                    />
                  </div>
                  <span className="text-[10px] text-slate-400 mt-1 block">
                    Vezels dragen synchroon de rek (E∥ = Vf·Ef + Vm·Em)
                  </span>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-mono mb-1">
                    <span className="text-amber-400 font-bold">E⊥ Transversaal (Loodrecht / Iso-spanning):</span>
                    <span className="text-amber-400 font-bold">{compTransverse.toFixed(1)} GPa</span>
                  </div>
                  <div className="w-full h-8 bg-slate-900 rounded-lg overflow-hidden border border-slate-800">
                    <div
                      className="h-full bg-gradient-to-r from-amber-500 to-rose-500 rounded-lg transition-all"
                      style={{ width: `${Math.min(100, (compTransverse / 400) * 100)}%` }}
                    />
                  </div>
                  <span className="text-[10px] text-slate-400 mt-1 block">
                    Gedomineerd door de soepele matrix (1/E⊥ = Vf/Ef + Vm/Em)
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-4 p-3 bg-slate-900/60 rounded-lg border border-slate-800 text-xs text-slate-300">
              <strong>Exameninzicht:</strong> Unidirectionele composieten zijn extreem anisotroop. Om quasi-isotroop gedrag te verkrijgen in vliegtuigrompen of windturbines, stapelt men lagen met verschillende oriëntaties ([0°/±45°/90°]) tot een quasi-isotroop laminaat!
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: NOTCH STRESS CONCENTRATION */}
      {activeTab === 'notch' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 space-y-4 bg-slate-950/60 p-5 rounded-xl border border-slate-800">
            <h3 className="text-sm font-bold text-rose-400 flex items-center gap-2">
              <ShieldAlert className="w-4 h-4" />
              Kerfgeometrie & Spanning
            </h3>

            <div>
              <div className="flex justify-between text-xs font-mono mb-1">
                <span className="text-slate-400">Kerfdiepte / Halve lengte (a):</span>
                <span className="text-white font-bold">{notchA.toFixed(1)} mm</span>
              </div>
              <input
                type="range"
                min="1"
                max="20"
                step="0.5"
                value={notchA}
                onChange={(e) => setNotchA(parseFloat(e.target.value))}
                className="w-full accent-rose-500 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-mono mb-1">
                <span className="text-slate-400">Kerfwortelstraal (ρ):</span>
                <span className="text-rose-400 font-bold">{notchRho.toFixed(2)} mm</span>
              </div>
              <input
                type="range"
                min="0.1"
                max="3"
                step="0.05"
                value={notchRho}
                onChange={(e) => setNotchRho(parseFloat(e.target.value))}
                className="w-full accent-rose-500 cursor-pointer"
              />
              <div className="text-[10px] text-slate-500 mt-0.5">Scherpere kerf (kleine ρ) = gigantische Kt!</div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-mono mb-1">
                <span className="text-slate-400">Nominale Trekspanning (σ0):</span>
                <span className="text-white font-bold">{notchSigma0} MPa</span>
              </div>
              <input
                type="range"
                min="50"
                max="400"
                step="10"
                value={notchSigma0}
                onChange={(e) => setNotchSigma0(parseInt(e.target.value))}
                className="w-full accent-rose-500 cursor-pointer"
              />
            </div>

            <div className="bg-slate-900/80 p-4 rounded-xl border border-rose-500/30 space-y-2 text-xs">
              <div className="text-rose-400 font-mono font-bold uppercase">Spanningspiek Uitkomst</div>
              <div className="flex justify-between text-slate-300">
                <span>Vormfactor Kt = 1 + 2√(a/ρ):</span>
                <span className="font-mono font-bold text-amber-400">{notchKt.toFixed(2)}×</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Piekspanning aan tip σmax:</span>
                <span className="font-mono font-bold text-rose-400 text-sm">{notchSigmaMax.toFixed(0)} MPa</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 bg-slate-950/60 p-5 rounded-xl border border-slate-800 flex flex-col justify-between">
            <div>
              <div className="text-sm font-bold text-white mb-2">Spanningsprofiel σ(x) vanaf Kerfpunt</div>
              
              <div className="w-full h-64 bg-slate-900/50 rounded-xl border border-slate-800 p-3 relative">
                <svg className="w-full h-full" viewBox="0 0 500 200">
                  <line x1="40" y1="20" x2="40" y2="180" stroke="#475569" strokeWidth="1.5" />
                  <line x1="40" y1="180" x2="480" y2="180" stroke="#475569" strokeWidth="1.5" />

                  <text x="20" y="25" fill="#94a3b8" fontSize="10" fontFamily="monospace">σ [MPa]</text>
                  <text x="400" y="195" fill="#94a3b8" fontSize="10" fontFamily="monospace">Afstand x [mm]</text>

                  {/* Nominal stress line */}
                  {(() => {
                    const nomY = 180 - (notchSigma0 / (notchSigmaMax * 1.1)) * 150;
                    return (
                      <g>
                        <line x1="40" y1={nomY} x2="480" y2={nomY} stroke="#38bdf8" strokeDasharray="3 3" />
                        <text x="360" y={nomY - 6} fill="#38bdf8" fontSize="10" fontFamily="monospace">
                          σ0 = {notchSigma0} MPa
                        </text>
                      </g>
                    );
                  })()}

                  {/* Stress concentration curve */}
                  {(() => {
                    const points: string[] = [];
                    const maxVal = notchSigmaMax * 1.1;

                    for (let x = 0; x <= 20; x += 0.2) {
                      // asymptotic falloff σ(x) = σ0 * (1 + (Kt-1)*exp(-x/(2*rho)))
                      const sig = notchSigma0 * (1 + (notchKt - 1) * Math.exp(-x / (2 * notchRho)));
                      const px = 40 + (x / 20) * 430;
                      const py = 180 - (sig / maxVal) * 150;
                      points.push(`${px},${py}`);
                    }

                    return (
                      <polyline
                        fill="none"
                        stroke="#f43f5e"
                        strokeWidth="3"
                        points={points.join(' ')}
                      />
                    );
                  })()}
                </svg>
              </div>
            </div>

            <div className="mt-4 p-3 bg-slate-900/60 rounded-lg border border-slate-800 text-xs text-slate-300">
              <strong>Ontwerples:</strong> Een scherpe overgang (bv. ρ = 0.2 mm bij een asboring) kan de elastische spanning met factor 10 vermenigvuldigen. Daarom rondt een goede ingenieur alle binnenhoeken altijd genereus af met een afrondingsstraal R!
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
