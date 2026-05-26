export interface WeightEntry {
  id: string;
  user_id?: string;
  weight: number;
  note?: string;
  recorded_at: Date;
}

export interface WorkoutSession {
  id: string;
  user_id?: string;
  started_at: Date;
  duration?: number;
  notes?: string;
}

export interface ExerciseEntry {
  id: string;
  user_id?: string;
  workout_session_id: string;
  exercise_name: string;
  sets: number;
  reps: number;
  weight: number;
  notes?: string;
}

export interface UserProfile {
  id: string;
  height_cm?: number;
  age?: number;
  sex?: "male" | "female";
  activity_level?: "sedentary" | "light" | "moderate" | "active" | "very_active";
  calorie_target?: number;
  weight_unit: "kg" | "lbs";
}

export type ActivityLevel = NonNullable<UserProfile["activity_level"]>;
export type Sex = NonNullable<UserProfile["sex"]>;
