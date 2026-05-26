"use client";

import { useLiveQuery } from "dexie-react-hooks";
import Link from "next/link";
import { db } from "@/lib/db";
import { AppShell } from "@/components/layout/AppShell";
import { StatCard, Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { WeightChart } from "@/components/weight/WeightChart";
import { WorkoutHistory } from "@/components/workout/WorkoutHistory";
import {
  calculateDMA,
  calculateWeeklyChange,
  buildChartData,
  getTrendDirection,
} from "@/lib/utils/weight";
import { groupExercisesBySession, getWorkoutStreak } from "@/lib/utils/workout";
import { formatWeight } from "@/lib/utils/format";
import { useAuthUser } from "@/hooks/useAuthUser";

export default function DashboardPage() {
  const { userId } = useAuthUser();
  const entries =
    useLiveQuery(
      () =>
        userId ? db.weightEntries.where("user_id").equals(userId).toArray() : [],
      [userId]
    ) ?? [];
  const sessions =
    useLiveQuery(
      () =>
        userId ? db.workoutSessions.where("user_id").equals(userId).toArray() : [],
      [userId]
    ) ?? [];
  const exercises =
    useLiveQuery(
      () =>
        userId ? db.exerciseEntries.where("user_id").equals(userId).toArray() : [],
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
  const trend = getTrendDirection(weeklyChange);
  const chartData = buildChartData(entries);
  const streak = getWorkoutStreak(sessions);
  const recentWorkouts = groupExercisesBySession(sessions, exercises).slice(0, 3);

  const weeklyLabel =
    weeklyChange === null
      ? "Need more data"
      : `${weeklyChange > 0 ? "+" : ""}${weeklyChange.toFixed(1)} ${unit} this week`;

  return (
    <AppShell>
      <div className="mx-auto max-w-lg px-4 py-6">
        <header className="mb-6">
          <p className="text-[13px] font-medium text-on-surface-muted">Outwork</p>
          <h1 className="text-2xl font-semibold text-on-surface-strong mt-1">Track your body. Train with intent.</h1>
        </header>

        <div className="mb-3">
          <StatCard
            hero
            label="Current Weight"
            value={latest ? formatWeight(latest.weight, unit) : "—"}
            subtext={latest ? "Latest entry" : "Log your first weigh-in"}
          />
        </div>

        <div className="grid grid-cols-2 gap-3 mb-6">
          <StatCard
            label="7-Day Average"
            value={dma ? formatWeight(dma, unit) : "—"}
            subtext={weeklyLabel}
            trend={trend}
          />
          <StatCard
            label="Workout Streak"
            value={streak > 0 ? `${streak} day${streak !== 1 ? "s" : ""}` : "—"}
            subtext={streak > 0 ? "Keep it going" : "Start a workout"}
          />
          <StatCard
            label="Calorie Target"
            value={profile?.calorie_target ? `${profile.calorie_target}` : "—"}
            subtext={profile?.calorie_target ? "cal/day" : "Set in profile"}
          />
        </div>

        <Card className="mb-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-semibold text-on-surface">Weight Trend</h2>
            <Link href="/weight" className="text-sm font-medium text-primary">
              View all
            </Link>
          </div>
          <WeightChart data={chartData} unit={unit} />
        </Card>

        <div className="mb-6">
          <Link href="/workout">
            <Button variant="secondary" className="w-full">Start a Workout</Button>
          </Link>
        </div>

        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-semibold text-on-surface">Recent Workouts</h2>
            <Link href="/workout" className="text-sm font-medium text-primary">
              View all
            </Link>
          </div>
          <WorkoutHistory workouts={recentWorkouts} />
        </section>
      </div>

      <Link
        href="/weight"
        aria-label="Log weight"
        className="fixed bottom-24 right-[max(1rem,calc(50vw-15rem))] z-40 flex h-14 w-14 items-center justify-center rounded-lg bg-primary text-on-primary shadow-[0_4px_12px_rgba(0,0,0,0.4)] transition duration-200 ease-[cubic-bezier(0.2,0,0,1)] hover:brightness-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface-0"
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
          <path d="M12 5v14M5 12h14" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </Link>
    </AppShell>
  );
}
