"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/lib/db";
import { AppShell } from "@/components/layout/AppShell";
import { StatCard, Card } from "@/components/ui/Card";
import { StartWorkoutButton } from "@/components/workout/StartWorkoutButton";
import { WorkoutHistory } from "@/components/workout/WorkoutHistory";
import {
  groupExercisesBySession,
  getWorkoutStreak,
  getPersonalRecords,
} from "@/lib/utils/workout";
import { useAuthUser } from "@/hooks/useAuthUser";

export default function WorkoutPage() {
  const { userId } = useAuthUser();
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

  const workouts = groupExercisesBySession(sessions, exercises);
  const streak = getWorkoutStreak(sessions);
  const prs = getPersonalRecords(exercises);
  const totalSessions = sessions.length;

  return (
    <AppShell>
      <div className="mx-auto max-w-lg px-4 py-6">
        <header className="mb-6">
          <h1 className="text-2xl font-semibold text-on-surface-strong">Workout</h1>
          <p className="text-sm text-on-surface-muted mt-1">Track sessions and progressive overload</p>
        </header>

        <div className="grid grid-cols-2 gap-3 mb-6">
          <StatCard
            label="Streak"
            value={streak > 0 ? `${streak} days` : "—"}
            subtext="Consecutive workout days"
          />
          <StatCard
            label="Total Sessions"
            value={totalSessions.toString()}
          />
        </div>

        <div className="mb-6">
          <StartWorkoutButton />
        </div>

        {prs.length > 0 && (
          <section className="mb-6">
            <h2 className="text-sm font-medium text-on-surface mb-3">Personal Records</h2>
            <Card>
              <div className="flex flex-col divide-y divide-outline-variant/80">
                {prs.slice(0, 5).map((pr) => (
                  <div key={pr.exercise_name} className="flex justify-between py-2.5">
                    <span className="text-sm text-on-surface">{pr.exercise_name}</span>
                    <span className="text-sm text-primary font-medium">
                      {pr.weight} × {pr.reps}
                    </span>
                  </div>
                ))}
              </div>
            </Card>
          </section>
        )}

        <section>
          <h2 className="text-sm font-medium text-on-surface mb-3">History</h2>
          <WorkoutHistory workouts={workouts} />
        </section>
      </div>
    </AppShell>
  );
}
