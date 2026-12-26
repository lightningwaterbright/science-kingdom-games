export type SectorId = 
  | 'sector-1' // H2 & H10: Mechanica & Plasticiteit
  | 'sector-2' // H3, H6 & H7: Atomen, Bindingen & Kristalstructuren
  | 'sector-3' // H4 & H5: Thermisch & Elektrisch Gedrag
  | 'sector-4' // H11, H13 & H14: Dislocaties, Diffusie & Fasetransformaties
  | 'sector-5' // H12 & H15: Polymeren & Composieten
  | 'sector-6' // H16, H17 & H18: Breuk, Vermoeiing & Kruip
  | 'sector-7'; // H20 & H25: Corrosie & Materiaalkeuze

export interface QuestionChoice {
  id: string;
  text: string;
  isCorrect: boolean;
  explanation: string;
}

export interface MissionStep {
  id: string;
  title: string;
  context: string;
  theorySnippet?: string;
  formula?: string;
  taskType: 'multiple-choice' | 'calculation' | 'matching' | 'diagnostic';
  question: string;
  choices?: QuestionChoice[];
  correctNumericValue?: number;
  tolerance?: number; // e.g. 0.05 for 5%
  unit?: string;
  hint?: string;
  explanation: string;
}

export interface SectorData {
  id: SectorId;
  number: number;
  title: string;
  subtitle: string;
  chapters: string[]; // e.g. ["H2 Stijfheid", "H10 Plasticiteit"]
  stationSystem: string; // e.g. "Primair Drukvat & Hangbrugkabel"
  description: string;
  narrativeBriefing: {
    speaker: 'Dr. Aris (AI)' | 'Ir. Veda (Hoofdingenieur)';
    text: string;
    criticalWarning: string;
  };
  steps: MissionStep[];
  rewardXP: number;
}

export interface FormulaItem {
  id: string;
  chapter: string;
  name: string;
  formula: string;
  variables: string;
  notes: string;
  examTip?: string;
}

export interface UserProgress {
  xp: number;
  level: number;
  repairedSectors: SectorId[];
  completedSteps: Record<string, boolean>;
  examScore: {
    answered: number;
    correct: number;
  };
  unlockedBadges: string[];
}

export interface Badge {
  id: string;
  title: string;
  description: string;
  icon: string;
  sectorReq?: SectorId;
}
