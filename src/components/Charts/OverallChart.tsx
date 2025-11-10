"use client";
import React from "react";
import { RunRow } from "../../types";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";

function aggregateByDate(rows: RunRow[]) {
  const map = new Map<string, number>();
  rows.forEach((r) => {
    map.set(r.date, (map.get(r.date) ?? 0) + r.miles);
  });
  const data = Array.from(map.entries())
    .map(([date, total]) => ({ date, total }))
    .sort((a, b) => a.date.localeCompare(b.date));
  return data;
}

export default function OverallChart({ rows }: { rows: RunRow[] }) {
  const data = aggregateByDate(rows);
  if (!data.length) return <div>No chart data</div>;
  return (
    <div style={{ height: 300 }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="date" />
          <YAxis />
          <Tooltip />
          <Line
            type="monotone"
            dataKey="total"
            stroke="#8884d8"
            strokeWidth={2}
            dot
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
