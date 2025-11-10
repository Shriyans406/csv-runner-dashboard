"use client";
import React from "react";
import { RunRow } from "../types";

type Metrics = { avg: number; min: number; max: number };

function computeMetrics(rows: RunRow[]): Metrics | null {
  if (!rows.length) return null;
  const vals = rows.map((r) => r.miles);
  const sum = vals.reduce((a, b) => a + b, 0);
  const avg = sum / vals.length;
  const min = Math.min(...vals);
  const max = Math.max(...vals);
  return { avg, min, max };
}

export default function MetricsCard({
  rows,
  title,
}: {
  rows: RunRow[];
  title?: string;
}) {
  const m = computeMetrics(rows);
  if (!m) {
    return <div className="p-4 border rounded">No data</div>;
  }
  return (
    <div className="p-4 border rounded grid grid-cols-3 gap-4">
      <div>
        <div className="text-sm text-gray-500">{title ?? "Overall"}</div>
        <div className="text-2xl font-semibold">{m.avg.toFixed(2)}</div>
        <div className="text-xs text-gray-500">Avg miles</div>
      </div>
      <div>
        <div className="text-sm text-gray-500">Min</div>
        <div className="text-2xl font-semibold">{m.min.toFixed(2)}</div>
        <div className="text-xs text-gray-500">Min miles</div>
      </div>
      <div>
        <div className="text-sm text-gray-500">Max</div>
        <div className="text-2xl font-semibold">{m.max.toFixed(2)}</div>
        <div className="text-xs text-gray-500">Max miles</div>
      </div>
    </div>
  );
}
