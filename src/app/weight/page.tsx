"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/lib/db";
import { AppShell } from "@/components/layout/AppShell";
import { StatCard, Card } from "@/components/ui/Card";
import { WeightForm } from "@/components/weight/WeightForm";
import { WeightChart } from "@/components/weight/WeightChart";
import { WeightHistory } from "@/components/weight/WeightHistory";
import {
  calculateDMA,
  calculateWeeklyChange,
  calculateMonthlyTrend,
  estimateFatLossPace,
  buildChartData,
  getTrendDirection,
} from "@/lib/utils/weight";
import { formatWeight } from "@/lib/utils/format";
import { useAuthUser } from "@/hooks/useAuthUser";

export default function WeightPage() {
  const { userId } = useAuthUser();
  const entries =
    useLiveQuery(
      () =>
        userId ? db.weightEntries.where("user_id").equals(userId).toArray() : [],
      [userId]
    ) ?? [];
  const profile = useLiveQuery(
    () => (userId ? db.userProfile.get(userId) : undefined),
    [userId]
  );
  const unit = profile?.weight_unit ?? "lbs";

  const sorted = [...entries].sort(
    (a, b) => new Date(b.recorded_at).getTime() - new Date(a.recorded_at).getTime()
  );
  const latest = sorted[0];
  const dma = calculateDMA(entries);
  const weeklyChange = calculateWeeklyChange(entries);
  const monthlyTrend = calculateMonthlyTrend(entries);
  const trend = getTrendDirection(weeklyChange);
  const chartData = buildChartData(entries, 60);

  return (
    <AppShell>
      <div className="mx-auto max-w-lg px-4 py-6">
        <header className="mb-6">
          <h1 className="text-2xl font-semibold text-on-surface-strong">Weight</h1>
          <p className="text-sm text-on-surface-muted mt-1">Daily logging builds accurate trends</p>
        </header>

        <div className="grid grid-cols-2 gap-3 mb-6">
          <StatCard
            label="Today"
            value={latest ? formatWeight(latest.weight, unit) : "—"}
          />
          <StatCard
            label="7-Day Avg"
            value={dma ? formatWeight(dma, unit) : "—"}
            subtext={
              weeklyChange !== null
                ? `${weeklyChange > 0 ? "+" : ""}${weeklyChange.toFixed(1)} ${unit}/wk`
                : undefined
            }
            trend={trend}
          />
          <StatCard
            label="30-Day Trend"
            value={
              monthlyTrend !== null
                ? `${monthlyTrend > 0 ? "+" : ""}${monthlyTrend.toFixed(1)} ${unit}`
                : "—"
            }
          />
          <StatCard
            label="Fat Loss Pace"
            value="Est."
            subtext={estimateFatLossPace(weeklyChange)}
          />
        </div>

        <Card className="mb-6">
          <h2 className="text-sm font-medium text-on-surface mb-3">Trend (60 days)</h2>
          <WeightChart data={chartData} unit={unit} />
          <p className="text-[10px] text-on-surface-faint mt-2 text-center">
            Gray = daily · Green = 7-day moving average
          </p>
        </Card>

        <Card className="mb-6">
          <h2 className="text-sm font-medium text-on-surface mb-3">Quick Log</h2>
          <WeightForm defaultWeight={latest?.weight} />
        </Card>

        <section>
          <h2 className="text-sm font-medium text-on-surface mb-3">History</h2>
          <Card>
            <WeightHistory entries={entries} unit={unit} />
          </Card>
        </section>
      </div>
    </AppShell>
  );
}
