"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";
import type { WeightDataPoint } from "@/lib/utils/weight";

interface WeightChartProps {
  data: WeightDataPoint[];
  unit?: "kg" | "lbs";
}

export function WeightChart({ data, unit = "lbs" }: WeightChartProps) {
  const hasData = data.some((d) => d.weight !== null || d.dma !== null);

  if (!hasData) {
    return (
      <div className="flex h-48 items-center justify-center rounded-md bg-surface-2">
        <p className="text-sm text-on-surface-muted">Log weight to see your trend</p>
      </div>
    );
  }

  const weights = data.filter((d) => d.weight !== null).map((d) => d.weight!);
  const dmas = data.filter((d) => d.dma !== null).map((d) => d.dma!);
  const allValues = [...weights, ...dmas];
  const min = Math.floor(Math.min(...allValues) - 2);
  const max = Math.ceil(Math.max(...allValues) + 2);

  return (
    <div className="h-52 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
          <XAxis
            dataKey="label"
            tick={{ fill: "#a9adb3", fontSize: 10 }}
            tickLine={false}
            axisLine={false}
            interval="preserveStartEnd"
          />
          <YAxis
            domain={[min, max]}
            tick={{ fill: "#a9adb3", fontSize: 10 }}
            tickLine={false}
            axisLine={false}
            width={40}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#1d2024",
              border: "1px solid #34373c",
              borderRadius: "12px",
              fontSize: "12px",
            }}
            labelStyle={{ color: "#a9adb3" }}
            formatter={(value, name) => [
              value !== null ? `${Number(value).toFixed(1)} ${unit}` : "—",
              name === "weight" ? "Weight" : "7-day avg",
            ]}
          />
          <ReferenceLine y={dmas[dmas.length - 1]} stroke="#4ade8033" strokeDasharray="3 3" />
          <Line
            type="monotone"
            dataKey="weight"
            stroke="#7d8389"
            strokeWidth={1.5}
            dot={{ fill: "#7d8389", r: 3 }}
            connectNulls={false}
          />
          <Line
            type="monotone"
            dataKey="dma"
            stroke="#4ade80"
            strokeWidth={2.5}
            dot={false}
            connectNulls
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
