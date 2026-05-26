"use client";

import { useState } from "react";
import { Card, StatCard } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import {
  calculateBMI,
  calculateBodyFatNavy,
  calculateGoalTimeline,
  calculateProteinRange,
  calculateTDEE,
  getBMICategory,
  inchesToCm,
  lbsToKg,
} from "@/lib/utils/calculators";

export function BMICalculator() {
  const [weight, setWeight] = useState("");
  const [heightFt, setHeightFt] = useState("");
  const [heightIn, setHeightIn] = useState("");
  const [result, setResult] = useState<{ bmi: number; category: string } | null>(null);

  function calculate() {
    const w = parseFloat(weight);
    const ft = parseFloat(heightFt) || 0;
    const inches = parseFloat(heightIn) || 0;
    const totalInches = ft * 12 + inches;
    if (isNaN(w) || totalInches <= 0) return;

    const weightKg = w * 0.453592;
    const heightCm = totalInches * 2.54;
    const bmi = calculateBMI(weightKg, heightCm);
    setResult({ bmi: Math.round(bmi * 10) / 10, category: getBMICategory(bmi) });
  }

  return (
    <CalculatorShell title="BMI Calculator">
      <Input label="Weight (lbs)" type="number" value={weight} onChange={(e) => setWeight(e.target.value)} />
      <div className="grid grid-cols-2 gap-2">
        <Input label="Height (ft)" type="number" value={heightFt} onChange={(e) => setHeightFt(e.target.value)} />
        <Input label="Height (in)" type="number" value={heightIn} onChange={(e) => setHeightIn(e.target.value)} />
      </div>
      <Button onClick={calculate} className="w-full">Calculate</Button>
      {result && (
        <div className="grid grid-cols-2 gap-2 mt-2">
          <StatCard label="BMI" value={result.bmi.toString()} />
          <StatCard label="Category" value={result.category} />
        </div>
      )}
    </CalculatorShell>
  );
}

export function TDEECalculator() {
  const [age, setAge] = useState("");
  const [sex, setSex] = useState<"male" | "female">("male");
  const [weight, setWeight] = useState("");
  const [heightFt, setHeightFt] = useState("");
  const [heightIn, setHeightIn] = useState("");
  const [activity, setActivity] = useState<"sedentary" | "light" | "moderate" | "active" | "very_active">("moderate");
  const [result, setResult] = useState<ReturnType<typeof calculateTDEE> | null>(null);

  function calculate() {
    const w = parseFloat(weight);
    const a = parseInt(age);
    const ft = parseFloat(heightFt) || 0;
    const inches = parseFloat(heightIn) || 0;
    const totalInches = ft * 12 + inches;
    if (isNaN(w) || isNaN(a) || totalInches <= 0) return;

    setResult(calculateTDEE(lbsToKg(w), inchesToCm(totalInches), a, sex, activity));
  }

  return (
    <CalculatorShell title="TDEE Calculator">
      <div className="grid grid-cols-2 gap-2">
        <Input label="Age" type="number" value={age} onChange={(e) => setAge(e.target.value)} />
        <SelectField label="Sex" value={sex} onChange={(v) => setSex(v as "male" | "female")} options={[["male", "Male"], ["female", "Female"]]} />
      </div>
      <Input label="Weight (lbs)" type="number" value={weight} onChange={(e) => setWeight(e.target.value)} />
      <div className="grid grid-cols-2 gap-2">
        <Input label="Height (ft)" type="number" value={heightFt} onChange={(e) => setHeightFt(e.target.value)} />
        <Input label="Height (in)" type="number" value={heightIn} onChange={(e) => setHeightIn(e.target.value)} />
      </div>
      <SelectField
        label="Activity"
        value={activity}
        onChange={(v) => setActivity(v as typeof activity)}
        options={[
          ["sedentary", "Sedentary"],
          ["light", "Light"],
          ["moderate", "Moderate"],
          ["active", "Active"],
          ["very_active", "Very Active"],
        ]}
      />
      <Button onClick={calculate} className="w-full">Calculate</Button>
      {result && (
        <div className="grid grid-cols-2 gap-2 mt-2">
          <StatCard label="BMR" value={`${result.bmr} cal`} />
          <StatCard label="TDEE" value={`${result.tdee} cal`} />
          <StatCard label="Cut" value={`${result.cut} cal`} subtext="-500 deficit" />
          <StatCard label="Bulk" value={`${result.bulk} cal`} subtext="+300 surplus" />
        </div>
      )}
    </CalculatorShell>
  );
}

export function ProteinCalculator() {
  const [weight, setWeight] = useState("");
  const [goal, setGoal] = useState<"cut" | "maintain" | "bulk">("maintain");
  const [result, setResult] = useState<{ min: number; max: number } | null>(null);

  function calculate() {
    const w = parseFloat(weight);
    if (isNaN(w)) return;
    setResult(calculateProteinRange(lbsToKg(w), goal));
  }

  return (
    <CalculatorShell title="Protein Calculator">
      <Input label="Weight (lbs)" type="number" value={weight} onChange={(e) => setWeight(e.target.value)} />
      <SelectField
        label="Goal"
        value={goal}
        onChange={(v) => setGoal(v as typeof goal)}
        options={[
          ["cut", "Fat Loss"],
          ["maintain", "Maintain"],
          ["bulk", "Muscle Gain"],
        ]}
      />
      <Button onClick={calculate} className="w-full">Calculate</Button>
      {result && (
        <StatCard
          label="Daily Protein"
          value={`${result.min}–${result.max}g`}
          subtext="Recommended range"
        />
      )}
    </CalculatorShell>
  );
}

export function BodyFatCalculator() {
  const [sex, setSex] = useState<"male" | "female">("male");
  const [waist, setWaist] = useState("");
  const [neck, setNeck] = useState("");
  const [heightFt, setHeightFt] = useState("");
  const [heightIn, setHeightIn] = useState("");
  const [result, setResult] = useState<number | null>(null);

  function calculate() {
    const w = parseFloat(waist);
    const n = parseFloat(neck);
    const ft = parseFloat(heightFt) || 0;
    const inches = parseFloat(heightIn) || 0;
    const totalInches = ft * 12 + inches;
    if (isNaN(w) || isNaN(n) || totalInches <= 0) return;

    const bf = calculateBodyFatNavy(sex, inchesToCm(w), inchesToCm(n), inchesToCm(totalInches));
    setResult(Math.round(bf * 10) / 10);
  }

  return (
    <CalculatorShell title="Body Fat (Navy Method)">
      <SelectField label="Sex" value={sex} onChange={(v) => setSex(v as "male" | "female")} options={[["male", "Male"], ["female", "Female"]]} />
      <Input label="Waist (in)" type="number" value={waist} onChange={(e) => setWaist(e.target.value)} />
      <Input label="Neck (in)" type="number" value={neck} onChange={(e) => setNeck(e.target.value)} />
      <div className="grid grid-cols-2 gap-2">
        <Input label="Height (ft)" type="number" value={heightFt} onChange={(e) => setHeightFt(e.target.value)} />
        <Input label="Height (in)" type="number" value={heightIn} onChange={(e) => setHeightIn(e.target.value)} />
      </div>
      <Button onClick={calculate} className="w-full">Calculate</Button>
      {result !== null && <StatCard label="Body Fat" value={`${result}%`} subtext="Estimate only" />}
    </CalculatorShell>
  );
}

export function GoalPaceCalculator() {
  const [current, setCurrent] = useState("");
  const [target, setTarget] = useState("");
  const [weekly, setWeekly] = useState("1");
  const [result, setResult] = useState<{ weeks: number; months: number; targetDate: Date } | null>(null);

  function calculate() {
    const c = parseFloat(current);
    const t = parseFloat(target);
    const w = parseFloat(weekly);
    if (isNaN(c) || isNaN(t) || isNaN(w) || w <= 0) return;
    setResult(calculateGoalTimeline(c, t, w));
  }

  return (
    <CalculatorShell title="Goal Pace">
      <Input label="Current Weight (lbs)" type="number" value={current} onChange={(e) => setCurrent(e.target.value)} />
      <Input label="Target Weight (lbs)" type="number" value={target} onChange={(e) => setTarget(e.target.value)} />
      <Input
        label="Weekly Loss Target (lbs)"
        type="number"
        step="0.25"
        value={weekly}
        onChange={(e) => setWeekly(e.target.value)}
      />
      <Button onClick={calculate} className="w-full">Calculate</Button>
      {result && (
        <div className="grid grid-cols-2 gap-2 mt-2">
          <StatCard label="Timeline" value={`${result.weeks} weeks`} subtext={`~${result.months} months`} />
          <StatCard
            label="Target Date"
            value={result.targetDate.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
          />
        </div>
      )}
    </CalculatorShell>
  );
}

function CalculatorShell({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Card>
      <h3 className="text-sm font-semibold text-on-surface mb-3">{title}</h3>
      <div className="flex flex-col gap-3">{children}</div>
    </Card>
  );
}

function SelectField({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: [string, string][];
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm text-on-surface-muted">{label}</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl bg-surface-1 border border-outline-variant px-4 py-2.5 text-on-surface-strong focus:outline-none focus:border-primary/50"
      >
        {options.map(([val, label]) => (
          <option key={val} value={val}>
            {label}
          </option>
        ))}
      </select>
    </div>
  );
}
