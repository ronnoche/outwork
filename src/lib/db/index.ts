import Dexie, { type EntityTable } from "dexie";
import type { ExerciseEntry, UserProfile, WeightEntry, WorkoutSession } from "@/lib/types";

class OutworkDB extends Dexie {
  weightEntries!: EntityTable<WeightEntry, "id">;
  workoutSessions!: EntityTable<WorkoutSession, "id">;
  exerciseEntries!: EntityTable<ExerciseEntry, "id">;
  userProfile!: EntityTable<UserProfile, "id">;

  constructor() {
    super("outwork");

    this.version(1).stores({
      weightEntries: "id, recorded_at",
      workoutSessions: "id, started_at",
      exerciseEntries: "id, workout_session_id, exercise_name",
      userProfile: "id",
    });
  }
}

export const db = new OutworkDB();

export async function getOrCreateProfile(): Promise<UserProfile> {
  const existing = await db.userProfile.get("default");
  if (existing) return existing;

  const profile: UserProfile = {
    id: "default",
    weight_unit: "lbs",
  };
  await db.userProfile.add(profile);
  return profile;
}

export async function updateProfile(updates: Partial<Omit<UserProfile, "id">>): Promise<UserProfile> {
  const profile = await getOrCreateProfile();
  const updated = { ...profile, ...updates };
  await db.userProfile.put(updated);
  return updated;
}
