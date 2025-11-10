"use client";
import React from "react";
import { RunRow } from "../../types";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";

export default function PersonChart({
  rows,
  person,
}: {
  rows: RunRow[];
  person: string;
}) {
  const personRows = rows.filter((r) => r.person === person);
  if (!personRows.length) return <div>No data for {person}</div>;
  const data = personRows
    .slice()
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((r) => ({ date: r.date, miles: r.miles }));
  return (
    <div style={{ height: 300 }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="date" />
          <YAxis />
          <Tooltip />
          <Bar dataKey="miles" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
