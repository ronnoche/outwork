import { db } from "@/lib/db";

const MIGRATION_KEY = "outwork_migrated_user";

export async function migrateLocalDataToUser(userId: string): Promise<void> {
  const migrated = localStorage.getItem(MIGRATION_KEY);
  if (migrated === userId) return;

  await db.transaction(
    "rw",
    [db.weightEntries, db.workoutSessions, db.exerciseEntries, db.userProfile],
    async () => {
      const orphanWeight = await db.weightEntries.filter((e) => !e.user_id).toArray();
      for (const entry of orphanWeight) {
        await db.weightEntries.update(entry.id, { user_id: userId });
      }

      const orphanSessions = await db.workoutSessions.filter((s) => !s.user_id).toArray();
      for (const session of orphanSessions) {
        await db.workoutSessions.update(session.id, { user_id: userId });
      }

      const orphanExercises = await db.exerciseEntries.filter((e) => !e.user_id).toArray();
      for (const entry of orphanExercises) {
        await db.exerciseEntries.update(entry.id, { user_id: userId });
      }

      const legacyProfile = await db.userProfile.get("default");
      if (legacyProfile) {
        const { id: _legacyId, ...rest } = legacyProfile;
        await db.userProfile.put({ id: userId, ...rest });
        if (_legacyId === "default" && _legacyId !== userId) {
          await db.userProfile.delete("default");
        }
      }
    }
  );

  localStorage.setItem(MIGRATION_KEY, userId);
}
