import type { ExerciseEntry, WorkoutSession } from "@/lib/types";
import { toDateKey } from "./format";

export interface WorkoutWithExercises extends WorkoutSession {
  exercises: ExerciseEntry[];
}

export interface PersonalRecord {
  exercise_name: string;
  weight: number;
  reps: number;
  date: Date;
}

export function calculateVolume(exercises: ExerciseEntry[]): number {
  return exercises.reduce((total, e) => total + e.sets * e.reps * e.weight, 0);
}

export function getPersonalRecords(allExercises: ExerciseEntry[]): PersonalRecord[] {
  const prMap = new Map<string, PersonalRecord>();

  for (const entry of allExercises) {
    const key = entry.exercise_name.toLowerCase();
    const existing = prMap.get(key);
    const score = entry.weight * entry.reps;

    if (!existing || score > existing.weight * existing.reps) {
      prMap.set(key, {
        exercise_name: entry.exercise_name,
        weight: entry.weight,
        reps: entry.reps,
        date: new Date(),
      });
    }
  }

  return Array.from(prMap.values()).sort((a, b) => a.exercise_name.localeCompare(b.exercise_name));
}

export function getWorkoutStreak(sessions: WorkoutSession[]): number {
  if (sessions.length === 0) return 0;

  const sorted = [...sessions].sort(
    (a, b) => new Date(b.started_at).getTime() - new Date(a.started_at).getTime()
  );

  const workoutDays = new Set(sorted.map((s) => toDateKey(new Date(s.started_at))));
  const today = startOfDay(new Date());
  let streak = 0;
  let checkDate = new Date(today);

  const todayKey = toDateKey(today);
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayKey = toDateKey(yesterday);

  if (!workoutDays.has(todayKey) && !workoutDays.has(yesterdayKey)) {
    return 0;
  }

  if (!workoutDays.has(todayKey)) {
    checkDate = yesterday;
  }

  while (workoutDays.has(toDateKey(checkDate))) {
    streak++;
    checkDate.setDate(checkDate.getDate() - 1);
  }

  return streak;
}

function startOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function getPreviousExerciseData(
  allExercises: ExerciseEntry[],
  exerciseName: string,
  currentSessionId?: string
): ExerciseEntry | null {
  const matching = allExercises
    .filter(
      (e) =>
        e.exercise_name.toLowerCase() === exerciseName.toLowerCase() &&
        e.workout_session_id !== currentSessionId
    )
    .sort((a, b) => {
      const sessionCompare = b.workout_session_id.localeCompare(a.workout_session_id);
      return sessionCompare;
    });

  return matching[0] ?? null;
}

export function groupExercisesBySession(
  sessions: WorkoutSession[],
  exercises: ExerciseEntry[]
): WorkoutWithExercises[] {
  const exerciseMap = new Map<string, ExerciseEntry[]>();
  for (const ex of exercises) {
    const list = exerciseMap.get(ex.workout_session_id) ?? [];
    list.push(ex);
    exerciseMap.set(ex.workout_session_id, list);
  }

  return sessions
    .sort((a, b) => new Date(b.started_at).getTime() - new Date(a.started_at).getTime())
    .map((session) => ({
      ...session,
      exercises: exerciseMap.get(session.id) ?? [],
    }));
}
