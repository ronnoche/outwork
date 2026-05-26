"use client";

import { useState } from "react";
import { v4 as uuidv4 } from "uuid";
import { useRouter } from "next/navigation";
import { db } from "@/lib/db";
import { Button } from "@/components/ui/Button";

export function StartWorkoutButton() {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function startWorkout() {
    setLoading(true);
    try {
      const id = uuidv4();
      await db.workoutSessions.add({
        id,
        started_at: new Date(),
      });
      router.push(`/workout/${id}`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button size="lg" className="w-full" onClick={startWorkout} disabled={loading}>
      {loading ? "Starting..." : "Start Workout"}
    </Button>
  );
}
