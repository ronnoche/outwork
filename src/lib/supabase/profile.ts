import type { UserProfile } from "@/lib/types";
import { createClient } from "./client";

export type SupabaseProfile = {
  id: string;
  height_cm: number | null;
  age: number | null;
  sex: "male" | "female" | null;
  activity_level: UserProfile["activity_level"] | null;
  calorie_target: number | null;
  weight_unit: "kg" | "lbs";
};

export function profileFromRow(row: SupabaseProfile): UserProfile {
  return {
    id: row.id,
    height_cm: row.height_cm ?? undefined,
    age: row.age ?? undefined,
    sex: row.sex ?? undefined,
    activity_level: row.activity_level ?? undefined,
    calorie_target: row.calorie_target ?? undefined,
    weight_unit: row.weight_unit,
  };
}

export function profileToRow(
  userId: string,
  profile: Partial<Omit<UserProfile, "id">>
): Partial<SupabaseProfile> {
  return {
    id: userId,
    height_cm: profile.height_cm ?? null,
    age: profile.age ?? null,
    sex: profile.sex ?? null,
    activity_level: profile.activity_level ?? null,
    calorie_target: profile.calorie_target ?? null,
    weight_unit: profile.weight_unit ?? "lbs",
  };
}

export async function fetchProfile(userId: string): Promise<UserProfile | null> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .maybeSingle();

  if (error || !data) return null;
  return profileFromRow(data as SupabaseProfile);
}

export async function upsertProfile(
  userId: string,
  updates: Partial<Omit<UserProfile, "id">>
): Promise<UserProfile | null> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("profiles")
    .upsert(profileToRow(userId, updates))
    .select()
    .single();

  if (error || !data) throw new Error(error?.message ?? "Failed to save profile");
  return profileFromRow(data as SupabaseProfile);
}
