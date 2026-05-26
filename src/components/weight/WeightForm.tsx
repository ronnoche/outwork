"use client";

import { useState } from "react";
import { v4 as uuidv4 } from "uuid";
import { db } from "@/lib/db";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useAuthUser } from "@/hooks/useAuthUser";

interface WeightFormProps {
  onSaved?: () => void;
  defaultWeight?: number;
}

export function WeightForm({ onSaved, defaultWeight }: WeightFormProps) {
  const { userId } = useAuthUser();
  const [weight, setWeight] = useState(defaultWeight?.toString() ?? "");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = parseFloat(weight);
    if (isNaN(parsed) || parsed <= 0 || !userId) return;

    setSaving(true);
    try {
      await db.weightEntries.add({
        id: uuidv4(),
        user_id: userId,
        weight: parsed,
        note: note.trim() || undefined,
        recorded_at: new Date(),
      });
      setWeight("");
      setNote("");
      onSaved?.();
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <div className="flex gap-3">
        <Input
          label="Weight (lbs)"
          type="number"
          inputMode="decimal"
          step="0.1"
          placeholder="185.0"
          value={weight}
          onChange={(e) => setWeight(e.target.value)}
          className="flex-1"
          autoFocus
        />
      </div>
      <Input
        label="Note (optional)"
        placeholder="Morning, fasted..."
        value={note}
        onChange={(e) => setNote(e.target.value)}
      />
      <Button type="submit" size="lg" disabled={saving || !weight} className="w-full">
        {saving ? "Saving..." : "Log Weight"}
      </Button>
    </form>
  );
}
