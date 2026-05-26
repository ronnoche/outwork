"use client";

import Link from "next/link";
import type { WorkoutWithExercises } from "@/lib/utils/workout";
import { calculateVolume } from "@/lib/utils/workout";
import { formatDate, formatDuration } from "@/lib/utils/format";
import { Card } from "@/components/ui/Card";

interface WorkoutHistoryProps {
  workouts: WorkoutWithExercises[];
}

export function WorkoutHistory({ workouts }: WorkoutHistoryProps) {
  if (workouts.length === 0) {
    return (
      <p className="text-sm text-on-surface-muted text-center py-8">No workouts logged yet</p>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {workouts.map((workout) => {
        const volume = calculateVolume(workout.exercises);
        const exerciseNames = [...new Set(workout.exercises.map((e) => e.exercise_name))];

        return (
          <Link key={workout.id} href={`/workout/${workout.id}`}>
            <Card className="hover:border-outline">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-on-surface-strong font-medium">
                    {formatDate(new Date(workout.started_at))}
                  </p>
                  <p className="text-xs text-on-surface-muted mt-0.5">
                    {exerciseNames.length} exercise{exerciseNames.length !== 1 ? "s" : ""}
                    {workout.duration ? ` · ${formatDuration(workout.duration)}` : ""}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-primary font-medium">
                    {volume.toLocaleString()} vol
                  </p>
                </div>
              </div>
              {exerciseNames.length > 0 && (
                <p className="text-xs text-on-surface-muted mt-2 truncate">
                  {exerciseNames.join(", ")}
                </p>
              )}
            </Card>
          </Link>
        );
      })}
    </div>
  );
}
