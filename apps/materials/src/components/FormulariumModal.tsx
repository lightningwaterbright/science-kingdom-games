import React, { useState, useMemo } from 'react';
import { Search, BookOpen, Lightbulb, Filter } from 'lucide-react';
import { FORMULARIUM } from '../data/formulariumData';

export const FormulariumModal: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedChapter, setSelectedChapter] = useState<string>('all');

  const chapters = useMemo(() => {
    const set = new Set<string>();
    FORMULARIUM.forEach((f) => set.add(f.chapter));
    return Array.from(set);
  }, []);

  const filteredFormulas = useMemo(() => {
    return FORMULARIUM.filter((f) => {
      const matchesSearch =
        f.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        f.formula.toLowerCase().includes(searchTerm.toLowerCase()) ||
        f.chapter.toLowerCase().includes(searchTerm.toLowerCase()) ||
        f.variables.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesChapter = selectedChapter === 'all' || f.chapter === selectedChapter;

      return matchesSearch && matchesChapter;
    });
  }, [searchTerm, selectedChapter]);

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <div className="flex items-center gap-2 text-cyan-400 font-mono text-xs uppercase tracking-wider mb-1">
          <BookOpen className="w-4 h-4" />
          Officieel Formularium & Notatieoverzicht • Cursus 2026–2027
        </div>
        <h2 className="text-2xl font-black text-white">Materiaalkunde Formulebank</h2>
        <p className="text-slate-400 text-xs sm:text-sm mt-1">
          Alle formules met de cursusnotaties (bv. σeng = σz,t en σtrue = σz,w), variabelen, definities en handige examentips.
        </p>

        {/* Search & Filter Bar */}
        <div className="mt-5 grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-7 relative">
            <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-500" />
            <input
              type="text"
              placeholder="Zoek formule, symbool of begrip (bv. Hooke, Schmid, Hollomon, Paris, Poisson)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div className="sm:col-span-5 relative flex items-center">
            <Filter className="w-4 h-4 absolute left-3 text-slate-500 pointer-events-none" />
            <select
              value={selectedChapter}
              onChange={(e) => setSelectedChapter(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-4 py-2.5 text-xs text-slate-300 focus:outline-none focus:border-cyan-500 appearance-none cursor-pointer"
            >
              <option value="all">Alle Hoofdstukken (H2 t/m H25)</option>
              {chapters.map((ch) => (
                <option key={ch} value={ch}>
                  {ch}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Formulas List */}
      <div className="space-y-4">
        {filteredFormulas.length === 0 ? (
          <div className="p-12 text-center bg-slate-900/50 rounded-2xl border border-slate-800 text-slate-400 text-sm">
            Geen formules gevonden voor &ldquo;{searchTerm}&rdquo;. Probeer een andere zoekterm.
          </div>
        ) : (
          filteredFormulas.map((f) => (
            <div
              key={f.id}
              className="bg-slate-900/80 border border-slate-800 hover:border-slate-700 rounded-2xl p-5 shadow-lg transition-all space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base font-bold text-white">{f.name}</h3>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-950 text-cyan-400 border border-cyan-800/50">
                  {f.chapter}
                </span>
              </div>

              {/* Formula Display Box */}
              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 font-mono text-xs sm:text-sm text-cyan-300 font-bold tracking-wide">
                {f.formula}
              </div>

              {/* Variables */}
              <div className="text-xs text-slate-300 font-mono">
                <span className="text-slate-500">Variabelen: </span>
                {f.variables}
              </div>

              {/* Notes */}
              <div className="text-xs text-slate-400 leading-relaxed">
                <span className="text-slate-500 font-semibold">Toelichting: </span>
                {f.notes}
              </div>

              {/* Exam Tip */}
              {f.examTip && (
                <div className="p-2.5 bg-amber-950/20 border border-amber-800/40 rounded-lg text-xs text-amber-300 flex items-start gap-2">
                  <Lightbulb className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                  <span>
                    <strong>Examentip:</strong> {f.examTip}
                  </span>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};
