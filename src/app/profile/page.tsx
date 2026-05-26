"use client";

import { useState, useEffect } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { updateProfile, db } from "@/lib/db";
import { AppShell } from "@/components/layout/AppShell";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { useAuthUser } from "@/hooks/useAuthUser";
import { fetchProfile, upsertProfile } from "@/lib/supabase/profile";
import type { ActivityLevel, Sex } from "@/lib/types";

export default function ProfilePage() {
  const { user, userId } = useAuthUser();
  const profile = useLiveQuery(
    () => (userId ? db.userProfile.get(userId) : undefined),
    [userId]
  );
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);

  const [heightFt, setHeightFt] = useState("");
  const [heightIn, setHeightIn] = useState("");
  const [age, setAge] = useState("");
  const [sex, setSex] = useState<Sex>("male");
  const [activity, setActivity] = useState<ActivityLevel>("moderate");
  const [calorieTarget, setCalorieTarget] = useState("");
  const [weightUnit, setWeightUnit] = useState<"kg" | "lbs">("lbs");

  useEffect(() => {
    if (!userId) return;

    fetchProfile(userId)
      .then(async (remote) => {
        if (!remote) return;
        await updateProfile(userId, remote);
      })
      .catch((err) => setSyncError(err instanceof Error ? err.message : "Sync failed"));
  }, [userId]);

  useEffect(() => {
    if (!profile) return;

    if (profile.height_cm) {
      const totalInches = profile.height_cm / 2.54;
      setHeightFt(Math.floor(totalInches / 12).toString());
      setHeightIn(Math.round(totalInches % 12).toString());
    }
    if (profile.age) setAge(profile.age.toString());
    if (profile.sex) setSex(profile.sex);
    if (profile.activity_level) setActivity(profile.activity_level);
    if (profile.calorie_target) setCalorieTarget(profile.calorie_target.toString());
    if (profile.weight_unit) setWeightUnit(profile.weight_unit);
  }, [profile]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!userId) return;

    setSaving(true);
    setSaved(false);
    setSyncError(null);

    const ft = parseFloat(heightFt) || 0;
    const inches = parseFloat(heightIn) || 0;
    const totalInches = ft * 12 + inches;

    const updates = {
      height_cm: totalInches > 0 ? totalInches * 2.54 : undefined,
      age: age ? parseInt(age) : undefined,
      sex,
      activity_level: activity,
      calorie_target: calorieTarget ? parseInt(calorieTarget) : undefined,
      weight_unit: weightUnit,
    };

    try {
      await updateProfile(userId, updates);
      await upsertProfile(userId, updates);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (err) {
      setSyncError(err instanceof Error ? err.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  }

  return (
    <AppShell>
      <div className="mx-auto max-w-lg px-4 py-6">
        <header className="mb-6">
          <h1 className="text-2xl font-semibold text-on-surface-strong">Profile</h1>
          <p className="text-sm text-on-surface-muted mt-1">Your stats and preferences</p>
        </header>

        <Card className="mb-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
              <span className="text-primary text-lg font-semibold">
                {user?.email?.[0]?.toUpperCase() ?? "O"}
              </span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-on-surface-strong font-medium truncate">{user?.email}</p>
              <p className="text-xs text-on-surface-muted">Signed in · syncs to Supabase</p>
            </div>
          </div>
          <form action="/auth/signout" method="post">
            <Button type="submit" variant="secondary" size="sm">
              Sign out
            </Button>
          </form>
        </Card>

        {syncError && (
          <p className="text-sm text-error rounded-xl bg-error/10 px-3 py-2 mb-4">{syncError}</p>
        )}

        <form onSubmit={handleSave} className="flex flex-col gap-4">
          <Card>
            <h2 className="text-sm font-medium text-on-surface mb-3">Body Stats</h2>
            <div className="flex flex-col gap-3">
              <div className="grid grid-cols-2 gap-2">
                <Input
                  label="Height (ft)"
                  type="number"
                  value={heightFt}
                  onChange={(e) => setHeightFt(e.target.value)}
                />
                <Input
                  label="Height (in)"
                  type="number"
                  value={heightIn}
                  onChange={(e) => setHeightIn(e.target.value)}
                />
              </div>
              <Input label="Age" type="number" value={age} onChange={(e) => setAge(e.target.value)} />
              <SelectField
                label="Sex"
                value={sex}
                onChange={(v) => setSex(v as Sex)}
                options={[
                  ["male", "Male"],
                  ["female", "Female"],
                ]}
              />
              <SelectField
                label="Activity Level"
                value={activity}
                onChange={(v) => setActivity(v as ActivityLevel)}
                options={[
                  ["sedentary", "Sedentary"],
                  ["light", "Light"],
                  ["moderate", "Moderate"],
                  ["active", "Active"],
                  ["very_active", "Very Active"],
                ]}
              />
            </div>
          </Card>

          <Card>
            <h2 className="text-sm font-medium text-on-surface mb-3">Preferences</h2>
            <div className="flex flex-col gap-3">
              <Input
                label="Daily Calorie Target"
                type="number"
                placeholder="2000"
                value={calorieTarget}
                onChange={(e) => setCalorieTarget(e.target.value)}
              />
              <SelectField
                label="Weight Unit"
                value={weightUnit}
                onChange={(v) => setWeightUnit(v as "kg" | "lbs")}
                options={[
                  ["lbs", "Pounds (lbs)"],
                  ["kg", "Kilograms (kg)"],
                ]}
              />
            </div>
          </Card>

          <Button type="submit" size="lg" disabled={saving || !userId}>
            {saving ? "Saving..." : saved ? "Saved!" : "Save Profile"}
          </Button>
        </form>
      </div>
    </AppShell>
  );
}

function SelectField({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: [string, string][];
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm text-on-surface-muted">{label}</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl bg-surface-1 border border-outline-variant px-4 py-2.5 text-on-surface-strong focus:outline-none focus:border-primary/50"
      >
        {options.map(([val, label]) => (
          <option key={val} value={val}>
            {label}
          </option>
        ))}
      </select>
    </div>
  );
}
