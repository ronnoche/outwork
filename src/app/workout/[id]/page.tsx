"use client";

import { use, useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { useRouter } from "next/navigation";
import { db } from "@/lib/db";
import { AppShell } from "@/components/layout/AppShell";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { ExerciseEntryForm } from "@/components/workout/ExerciseEntryForm";
import { calculateVolume } from "@/lib/utils/workout";
import { formatDate } from "@/lib/utils/format";
import { useAuthUser } from "@/hooks/useAuthUser";

export default function ActiveWorkoutPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const [finishing, setFinishing] = useState(false);
  const { userId } = useAuthUser();

  const session = useLiveQuery(() => db.workoutSessions.get(id), [id]);
  const sessionExercises =
    useLiveQuery(
      () => db.exerciseEntries.where("workout_session_id").equals(id).toArray(),
      [id]
    ) ?? [];
  const allExercises =
    useLiveQuery(
      () =>
        userId ? db.exerciseEntries.where("user_id").equals(userId).toArray() : [],
      [userId]
    ) ?? [];

  if (session === undefined) {
    return (
      <AppShell>
        <div className="flex items-center justify-center h-64">
          <p className="text-on-surface-muted">Loading...</p>
        </div>
      </AppShell>
    );
  }

  if (!session) {
    return (
      <AppShell>
        <div className="flex flex-col items-center justify-center h-64 gap-4">
          <p className="text-on-surface-muted">Workout not found</p>
          <Button onClick={() => router.push("/workout")}>Back to Workouts</Button>
        </div>
      </AppShell>
    );
  }

  const volume = calculateVolume(sessionExercises);
  const startedAt = new Date(session.started_at);
  const elapsedMinutes = Math.round((Date.now() - startedAt.getTime()) / 60000);

  async function finishWorkout() {
    setFinishing(true);
    try {
      await db.workoutSessions.update(id, { duration: elapsedMinutes });
      router.push("/workout");
    } finally {
      setFinishing(false);
    }
  }

  async function deleteExercise(exerciseId: string) {
    await db.exerciseEntries.delete(exerciseId);
  }

  return (
    <AppShell>
      <div className="mx-auto max-w-lg px-4 py-6">
        <header className="mb-6">
          <p className="text-xs text-primary/80">Active Workout</p>
          <h1 className="text-2xl font-semibold text-on-surface-strong mt-1">
            {formatDate(startedAt)}
          </h1>
          <p className="text-sm text-on-surface-muted mt-1">
            {elapsedMinutes} min · {volume.toLocaleString()} total volume
          </p>
        </header>

        {sessionExercises.length > 0 && (
          <section className="mb-6">
            <h2 className="text-sm font-medium text-on-surface mb-3">Logged</h2>
            <div className="flex flex-col gap-2">
              {sessionExercises.map((ex) => (
                <Card key={ex.id}>
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-on-surface-strong font-medium">{ex.exercise_name}</p>
                      <p className="text-sm text-on-surface-muted">
                        {ex.sets} × {ex.reps} @ {ex.weight} lbs
                      </p>
                    </div>
                    <Button variant="ghost" size="sm" onClick={() => deleteExercise(ex.id)}>
                      Remove
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </section>
        )}

        <div className="mb-6">
          <ExerciseEntryForm
            sessionId={id}
            allExercises={allExercises}
            onAdded={() => {}}
          />
        </div>

        <Button
          variant="secondary"
          size="lg"
          className="w-full"
          onClick={finishWorkout}
          disabled={finishing}
        >
          {finishing ? "Finishing..." : "Finish Workout"}
        </Button>
      </div>
    </AppShell>
  );
}
