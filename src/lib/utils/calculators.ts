import type { ActivityLevel, Sex } from "@/lib/types";

export function calculateBMI(weightKg: number, heightCm: number): number {
  const heightM = heightCm / 100;
  return weightKg / (heightM * heightM);
}

export function getBMICategory(bmi: number): string {
  if (bmi < 18.5) return "Underweight";
  if (bmi < 25) return "Normal";
  if (bmi < 30) return "Overweight";
  return "Obese";
}

const ACTIVITY_MULTIPLIERS: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
};

export function calculateBMR(weightKg: number, heightCm: number, age: number, sex: Sex): number {
  if (sex === "male") {
    return 10 * weightKg + 6.25 * heightCm - 5 * age + 5;
  }
  return 10 * weightKg + 6.25 * heightCm - 5 * age - 161;
}

export function calculateTDEE(
  weightKg: number,
  heightCm: number,
  age: number,
  sex: Sex,
  activity: ActivityLevel
): { bmr: number; tdee: number; cut: number; maintain: number; bulk: number } {
  const bmr = calculateBMR(weightKg, heightCm, age, sex);
  const tdee = Math.round(bmr * ACTIVITY_MULTIPLIERS[activity]);

  return {
    bmr: Math.round(bmr),
    tdee,
    cut: Math.round(tdee - 500),
    maintain: tdee,
    bulk: Math.round(tdee + 300),
  };
}

export function calculateProteinRange(
  weightKg: number,
  goal: "cut" | "maintain" | "bulk"
): { min: number; max: number } {
  const ranges = {
    cut: { min: 1.8, max: 2.4 },
    maintain: { min: 1.6, max: 2.0 },
    bulk: { min: 1.6, max: 2.2 },
  };
  const range = ranges[goal];
  return {
    min: Math.round(weightKg * range.min),
    max: Math.round(weightKg * range.max),
  };
}

export function calculateBodyFatNavy(
  sex: Sex,
  waistCm: number,
  neckCm: number,
  heightCm: number
): number {
  if (sex === "male") {
    return (
      495 /
        (1.0324 -
          0.19077 * Math.log10(waistCm - neckCm) +
          0.15456 * Math.log10(heightCm)) -
      450
    );
  }
  return (
    495 /
      (1.29579 -
        0.35004 * Math.log10(waistCm + 0 - neckCm) +
        0.221 * Math.log10(heightCm)) -
    450
  );
}

export function calculateGoalTimeline(
  currentWeight: number,
  targetWeight: number,
  weeklyLoss: number
): { weeks: number; months: number; targetDate: Date } {
  const totalLoss = Math.abs(currentWeight - targetWeight);
  const weeks = Math.ceil(totalLoss / weeklyLoss);
  const months = Math.round((weeks / 4.33) * 10) / 10;

  const targetDate = new Date();
  targetDate.setDate(targetDate.getDate() + weeks * 7);

  return { weeks, months, targetDate };
}

export function lbsToKg(lbs: number): number {
  return lbs * 0.453592;
}

export function kgToLbs(kg: number): number {
  return kg * 2.20462;
}

export function inchesToCm(inches: number): number {
  return inches * 2.54;
}
