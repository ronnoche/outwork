import type { WeightEntry } from "@/lib/types";
import { startOfDay, toDateKey } from "./format";

export interface WeightDataPoint {
  date: string;
  weight: number | null;
  dma: number | null;
  label: string;
}

export function calculateDMA(entries: WeightEntry[], window = 7): number | null {
  if (entries.length === 0) return null;

  const sorted = [...entries].sort(
    (a, b) => new Date(b.recorded_at).getTime() - new Date(a.recorded_at).getTime()
  );

  const recent = sorted.slice(0, window);
  const sum = recent.reduce((acc, e) => acc + e.weight, 0);
  return sum / recent.length;
}

export function calculateWeeklyChange(entries: WeightEntry[]): number | null {
  if (entries.length < 2) return null;

  const sorted = [...entries].sort(
    (a, b) => new Date(b.recorded_at).getTime() - new Date(a.recorded_at).getTime()
  );

  const latest = sorted[0];
  const weekAgo = sorted.find((e) => {
    const diff = new Date(latest.recorded_at).getTime() - new Date(e.recorded_at).getTime();
    return diff >= 6 * 24 * 60 * 60 * 1000;
  });

  if (!weekAgo) return null;
  return latest.weight - weekAgo.weight;
}

export function calculateMonthlyTrend(entries: WeightEntry[]): number | null {
  if (entries.length < 2) return null;

  const sorted = [...entries].sort(
    (a, b) => new Date(a.recorded_at).getTime() - new Date(b.recorded_at).getTime()
  );

  const now = Date.now();
  const monthAgo = now - 30 * 24 * 60 * 60 * 1000;

  const recentEntries = sorted.filter((e) => new Date(e.recorded_at).getTime() >= monthAgo);
  if (recentEntries.length < 2) return null;

  const first = recentEntries[0];
  const last = recentEntries[recentEntries.length - 1];
  return last.weight - first.weight;
}

export function estimateFatLossPace(weeklyChange: number | null): string {
  if (weeklyChange === null) return "Not enough data";
  if (weeklyChange >= 0) return "Maintaining or gaining";

  const lbsPerWeek = Math.abs(weeklyChange);
  if (lbsPerWeek <= 1) return `~${(lbsPerWeek * 0.75).toFixed(1)} lbs fat/week (est.)`;
  if (lbsPerWeek <= 2) return `~${(lbsPerWeek * 0.7).toFixed(1)} lbs fat/week (est.)`;
  return "Fast loss — watch muscle retention";
}

export function buildChartData(entries: WeightEntry[], days = 30): WeightDataPoint[] {
  const sorted = [...entries].sort(
    (a, b) => new Date(a.recorded_at).getTime() - new Date(b.recorded_at).getTime()
  );

  const byDay = new Map<string, number>();
  for (const entry of sorted) {
    byDay.set(toDateKey(new Date(entry.recorded_at)), entry.weight);
  }

  const result: WeightDataPoint[] = [];
  const today = startOfDay(new Date());

  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const key = toDateKey(date);
    const weight = byDay.get(key) ?? null;

    const label = date.toLocaleDateString("en-US", { month: "short", day: "numeric" });

    result.push({ date: key, weight, dma: null, label });
  }

  for (let i = 0; i < result.length; i++) {
    const windowStart = Math.max(0, i - 6);
    const window = result.slice(windowStart, i + 1).filter((d) => d.weight !== null);

    if (window.length > 0) {
      const avg = window.reduce((sum, d) => sum + (d.weight ?? 0), 0) / window.length;
      result[i].dma = Math.round(avg * 10) / 10;
    }
  }

  return result;
}

export function getTrendDirection(weeklyChange: number | null): "down" | "up" | "flat" | "unknown" {
  if (weeklyChange === null) return "unknown";
  if (weeklyChange < -0.2) return "down";
  if (weeklyChange > 0.2) return "up";
  return "flat";
}
