"use client";
import React, { useState } from "react";
import { parseCSV } from "../lib/utils";
import { RunRow } from "../types";

type Props = { onData: (rows: RunRow[]) => void };

export default function CsvUploader({ onData }: Props) {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    setError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.name.toLowerCase().endsWith(".csv")) {
      setError("Please upload a .csv file");
      return;
    }
    setLoading(true);
    const text = await file.text();
    const res = await parseCSV(text);
    setLoading(false);
    if (res.errors.length) {
      setError(res.errors.join("; "));
      onData([]); // clear previous
      return;
    }
    onData(res.rows);
  }

  return (
    <div className="mb-6">
      <label className="block mb-2 font-medium">Upload CSV</label>
      <input
        type="file"
        accept=".csv,text/csv"
        onChange={handleFile}
        aria-label="Upload CSV with columns: date, person, miles run"
        className="p-2 border rounded"
      />
      {loading && <div className="mt-2">Parsing...</div>}
      {error && (
        <div role="alert" className="mt-2 text-red-700">
          {error}
        </div>
      )}
      <div className="mt-2 text-sm text-gray-600">
        Sample CSV: <code>date,person,miles run</code> (date ISO or parseable)
      </div>
    </div>
  );
}
