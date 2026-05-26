"use client";

import { db } from "@/lib/db";
import type { WeightEntry } from "@/lib/types";
import { formatDate, formatWeight } from "@/lib/utils/format";
import { Button } from "@/components/ui/Button";

interface WeightHistoryProps {
  entries: WeightEntry[];
  unit?: "kg" | "lbs";
}

export function WeightHistory({ entries, unit = "lbs" }: WeightHistoryProps) {
  const sorted = [...entries].sort(
    (a, b) => new Date(b.recorded_at).getTime() - new Date(a.recorded_at).getTime()
  );

  if (sorted.length === 0) {
    return (
      <p className="text-sm text-on-surface-muted text-center py-8">No entries yet</p>
    );
  }

  async function handleDelete(id: string) {
    await db.weightEntries.delete(id);
  }

  return (
    <div className="flex flex-col divide-y divide-outline-variant/80">
      {sorted.map((entry) => (
        <div key={entry.id} className="flex items-center justify-between py-3">
          <div>
            <p className="text-on-surface-strong font-medium">{formatWeight(entry.weight, unit)}</p>
            <p className="text-xs text-on-surface-muted">{formatDate(new Date(entry.recorded_at))}</p>
            {entry.note && <p className="text-xs text-on-surface-muted mt-0.5">{entry.note}</p>}
          </div>
          <Button variant="ghost" size="sm" onClick={() => handleDelete(entry.id)}>
            Delete
          </Button>
        </div>
      ))}
    </div>
  );
}
