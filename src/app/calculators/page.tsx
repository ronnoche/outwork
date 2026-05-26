"use client";

import { AppShell } from "@/components/layout/AppShell";
import {
  BMICalculator,
  TDEECalculator,
  ProteinCalculator,
  BodyFatCalculator,
  GoalPaceCalculator,
} from "@/components/calculators/Calculators";

export default function CalculatorsPage() {
  return (
    <AppShell>
      <div className="mx-auto max-w-lg px-4 py-6">
        <header className="mb-6">
          <h1 className="text-2xl font-semibold text-on-surface-strong">Calculators</h1>
          <p className="text-sm text-on-surface-muted mt-1">Quick health and body metrics</p>
        </header>

        <div className="flex flex-col gap-4">
          <BMICalculator />
          <TDEECalculator />
          <ProteinCalculator />
          <BodyFatCalculator />
          <GoalPaceCalculator />
        </div>
      </div>
    </AppShell>
  );
}
