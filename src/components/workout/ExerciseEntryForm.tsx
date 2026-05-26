"use client";

import { useState } from "react";
import { v4 as uuidv4 } from "uuid";
import { db } from "@/lib/db";
import type { ExerciseEntry } from "@/lib/types";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import { getPreviousExerciseData } from "@/lib/utils/workout";
import { useAuthUser } from "@/hooks/useAuthUser";

interface ExerciseEntryFormProps {
  sessionId: string;
  allExercises: ExerciseEntry[];
  onAdded: () => void;
}

export function ExerciseEntryForm({ sessionId, allExercises, onAdded }: ExerciseEntryFormProps) {
  const { userId } = useAuthUser();
  const [name, setName] = useState("");
  const [sets, setSets] = useState("3");
  const [reps, setReps] = useState("10");
  const [weight, setWeight] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  const previous = name ? getPreviousExerciseData(allExercises, name, sessionId) : null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !userId) return;

    const parsedSets = parseInt(sets);
    const parsedReps = parseInt(reps);
    const parsedWeight = parseFloat(weight);

    if (isNaN(parsedSets) || isNaN(parsedReps) || isNaN(parsedWeight)) return;

    setSaving(true);
    try {
      await db.exerciseEntries.add({
        id: uuidv4(),
        user_id: userId,
        workout_session_id: sessionId,
        exercise_name: name.trim(),
        sets: parsedSets,
        reps: parsedReps,
        weight: parsedWeight,
        notes: notes.trim() || undefined,
      });
      setName("");
      setSets("3");
      setReps("10");
      setWeight("");
      setNotes("");
      onAdded();
    } finally {
      setSaving(false);
    }
  }

  function usePrevious() {
    if (!previous) return;
    setSets(previous.sets.toString());
    setReps(previous.reps.toString());
    setWeight(previous.weight.toString());
  }

  return (
    <Card>
      <h3 className="text-sm font-medium text-on-surface mb-3">Add Exercise</h3>
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <Input
          label="Exercise"
          placeholder="Bench Press"
          value={name}
          onChange={(e) => setName(e.target.value)}
          list="exercise-suggestions"
        />
        <datalist id="exercise-suggestions">
          {getUniqueExercises(allExercises).map((ex) => (
            <option key={ex} value={ex} />
          ))}
        </datalist>

        {previous && (
          <button
            type="button"
            onClick={usePrevious}
            className="text-xs text-primary/80 hover:text-primary text-left"
          >
            Last: {previous.sets}×{previous.reps} @ {previous.weight} lbs
          </button>
        )}

        <div className="grid grid-cols-3 gap-2">
          <Input label="Sets" type="number" value={sets} onChange={(e) => setSets(e.target.value)} />
          <Input label="Reps" type="number" value={reps} onChange={(e) => setReps(e.target.value)} />
          <Input
            label="Weight"
            type="number"
            inputMode="decimal"
            step="2.5"
            placeholder="135"
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
          />
        </div>

        <Button type="submit" disabled={saving || !name || !weight}>
          Add Set Group
        </Button>
      </form>
    </Card>
  );
}

function getUniqueExercises(exercises: ExerciseEntry[]): string[] {
  const names = new Set(exercises.map((e) => e.exercise_name));
  return Array.from(names).sort();
}
