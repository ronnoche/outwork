"use client";

import { useState } from "react";
import { v4 as uuidv4 } from "uuid";
import { useRouter } from "next/navigation";
import { db } from "@/lib/db";
import { Button } from "@/components/ui/Button";
import { useAuthUser } from "@/hooks/useAuthUser";

export function StartWorkoutButton() {
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { userId } = useAuthUser();

  async function startWorkout() {
    if (!userId) return;
    setLoading(true);
    try {
      const id = uuidv4();
      await db.workoutSessions.add({
        id,
        user_id: userId,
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
