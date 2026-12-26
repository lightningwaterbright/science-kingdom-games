"use client";

import type { ComponentType } from "react";
import type { SimId } from "@/data/chapters/types";
import type { SimProps } from "./common";
import { BenchSim, CrtSim, MillikanSim, RutherfordSim } from "./AtomicSims";
import { PrecipSim, TitrationSim, VesselSim } from "./MatterSims";
import { BondSim, OrbitalSim, VseprSim } from "./QuantumSims";
import { GasSim, LatticeSim, PlotSim } from "./PhysSims";
import { BandSim, CellSim, MacroSim, NuclearSim, ReactorSim } from "./ReactorSims";
import { TrendSim } from "./TrendSim";

export const SIM_COMPONENTS: Record<SimId, ComponentType<SimProps>> = {
  bench: BenchSim,
  crt: CrtSim,
  rutherford: RutherfordSim,
  millikan: MillikanSim,
  vessel: VesselSim,
  precip: PrecipSim,
  titration: TitrationSim,
  gas: GasSim,
  orbital: OrbitalSim,
  bond: BondSim,
  vsepr: VseprSim,
  lattice: LatticeSim,
  plot: PlotSim,
  reactor: ReactorSim,
  cell: CellSim,
  nuclear: NuclearSim,
  band: BandSim,
  macro: MacroSim,
  trends: TrendSim,
};

export function SimHost({
  id,
  variant,
  onGoal,
}: {
  id: SimId;
  variant?: string;
  onGoal?: (goalId: string) => void;
}) {
  const Cmp = SIM_COMPONENTS[id];
  return <Cmp onGoal={onGoal} preset={variant ? { variant } : undefined} />;
}
