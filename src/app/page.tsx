"use client";

import React, { useMemo, useState } from "react";
import Papa from "papaparse";
// SHADCN IMPORTS (Only necessary components remain)
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectItem,
  SelectTrigger,
  SelectContent,
  SelectValue,
} from "@/components/ui/select";

// RECHARTS IMPORTS
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  // ... (rest of recharts imports)
} from "recharts";

// --- HELPER COMPONENTS ---

// 1. Stat Card (For key metrics - grid-based)
interface StatCardProps {
  title: string;
  value: string | number;
}
const StatCard: React.FC<StatCardProps> = ({ title, value }) => (
  <Card className="text-center bg-white shadow-sm hover:shadow-md transition-shadow">
    <CardHeader className="p-3 pb-0">
      <CardTitle className="text-sm font-semibold uppercase text-gray-500 tracking-wider">
        {title}
      </CardTitle>
    </CardHeader>
    <CardContent className="p-3 pt-1">
      <div className="text-3xl font-bold text-blue-600">{value}</div>
    </CardContent>
  </Card>
);

// 2. Metrics List (Simulates a table using Flex/Divs)
interface MetricsListProps {
  data: { label: string; value: string | number; unit: string }[];
  title: string;
}
const MetricsList: React.FC<MetricsListProps> = ({ data, title }) => (
  <div className="space-y-3">
    <h3 className="text-lg font-semibold text-gray-700">{title}</h3>
    <div className="border rounded-md divide-y divide-gray-200 bg-white">
      {data.map((item) => (
        <div
          key={item.label}
          className="flex justify-between p-3 hover:bg-gray-50 transition-colors"
        >
          {/* Label (Left Side) */}
          <span className="font-medium text-gray-700 w-1/2">{item.label}</span>
          {/* Value (Right Side) */}
          <span className="text-right font-bold text-blue-600">
            {item.value} {item.unit}
          </span>
        </div>
      ))}
    </div>
  </div>
);
// -------------------------

export default function Home() {
  const [data, setData] = useState<any[]>([]);
  const [error, setError] = useState("");
  const [selectedPerson, setSelectedPerson] = useState<string>("");

  // Parse CSV file (Logic Unchanged)
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    // ... [handleFileUpload logic remains the same]
    const file = e.target.files?.[0];
    if (!file) return;

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const rows = results.data as any[];
        const headers = Object.keys(rows[0] || {});
        if (
          !headers.includes("date") ||
          !headers.includes("person") ||
          !headers.includes("miles run")
        ) {
          setError("Invalid CSV headers. Expected: date, person, miles run");
          setData([]);
          return;
        }

        const cleaned = rows.map((r) => ({
          date: r.date,
          person: r.person,
          miles: parseFloat(r["miles run"]) || 0,
        }));
        setData(cleaned);
        setError("");
        setSelectedPerson("");
      },
      error: () => setError("Error reading file"),
    });
  };

  // Unique people list (Logic Unchanged)
  const people = useMemo(() => {
    const s = new Set(data.map((d) => d.person));
    return Array.from(s).sort();
  }, [data]);

  // Overall stats calculations
  const overallMiles = data.reduce((a, b) => a + b.miles, 0);
  const overallRuns = data.length;
  const avg = overallRuns > 0 ? (overallMiles / overallRuns).toFixed(2) : 0;
  const max = overallRuns > 0 ? Math.max(...data.map((d) => d.miles)) : 0;

  // Selected Person Stats
  const filteredData = data.filter((d) => d.person === selectedPerson);
  const personMiles = filteredData.reduce((a, b) => a + b.miles, 0);
  const personRuns = filteredData.length;
  const personAvg = personRuns > 0 ? (personMiles / personRuns).toFixed(2) : 0;
  const personMax =
    personRuns > 0 ? Math.max(...filteredData.map((d) => d.miles)) : 0;

  // --- CHART COMPONENTS (Styling for blue line retained) ---

  const chartComponent = (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
        <XAxis dataKey="date" />
        <YAxis />
        <Tooltip
          contentStyle={{
            background: "#fff",
            border: "1px solid #ccc",
            borderRadius: "4px",
          }}
        />
        <Legend />
        <Line
          type="monotone"
          dataKey="miles"
          stroke="#3b82f6"
          name="Total Miles Run"
          strokeWidth={3}
          dot={false}
        />
      </LineChart>
    </ResponsiveContainer>
  );

  const personChartComponent = selectedPerson && (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={filteredData}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
        <XAxis dataKey="date" />
        <YAxis />
        <Tooltip
          contentStyle={{
            background: "#fff",
            border: "1px solid #ccc",
            borderRadius: "4px",
          }}
        />
        <Legend />
        <Line
          type="monotone"
          dataKey="miles"
          stroke="#10b981"
          name={`${selectedPerson}'s Miles`}
          strokeWidth={3}
          dot={false}
        />
      </LineChart>
    </ResponsiveContainer>
  );

  // --- RENDER ---

  return (
    <main className="min-h-screen bg-gray-50 text-gray-900 p-6 md:p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <header className="text-center space-y-2 pb-4">
          <h1 className="text-4xl font-extrabold tracking-tight text-gray-800">
            Runner Performance Dashboard
          </h1>
          <p className="text-gray-600 text-md">
            Data Visualization for CSV-based Running Logs
          </p>
        </header>

        {/* 1. Upload Section */}
        <Card
          className={`shadow-lg ${
            error ? "border-red-500" : "border-l-4 border-blue-500"
          }`}
        >
          <CardHeader>
            <CardTitle className="text-2xl font-semibold">
              Data Upload
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="csv" className="text-base">
                Select CSV File
              </Label>
              <Input
                type="file"
                id="csv"
                accept=".csv"
                onChange={handleFileUpload}
                className="mt-2 cursor-pointer"
              />
              <p className="text-sm text-gray-500 mt-1">
                Required headers:{" "}
                <code className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full font-mono text-xs font-medium">
                  date
                </code>
                ,{" "}
                <code className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full font-mono text-xs font-medium">
                  person
                </code>
                ,{" "}
                <code className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full font-mono text-xs font-medium">
                  miles run
                </code>
              </p>
            </div>
            {error && (
              <p className="text-sm font-medium text-red-600">{error}</p>
            )}
          </CardContent>
        </Card>

        {data.length > 0 && (
          <>
            {/* 2. Overall Metrics Grid (Stat Cards) */}
            <h2 className="text-2xl font-bold text-gray-700 pt-4">
              Overall Performance Summary
            </h2>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard title="Total Runs Logged : " value={overallRuns} />
              <StatCard
                title="Total Miles Tracked"
                value={`${overallMiles.toFixed(2)}`}
              />
              <StatCard
                title="Average Distance (Per Run) : "
                value={`${avg}`}
              />
              <StatCard title="Longest Single Run : " value={`${max}`} />
            </div>

            {/* 3. Overall Chart Section */}
            <Card>
              <CardHeader>
                <CardTitle className="text-xl font-semibold">
                  Mileage Trend Over Time (All Runners)
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4">{chartComponent}</CardContent>
            </Card>

            {/* 4. Per-Person Analysis */}
            <Card>
              <CardHeader>
                <CardTitle className="text-xl font-semibold">
                  Individual Runner Analysis
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Select Control */}
                <div className="w-full md:w-[300px] space-y-1">
                  <Label htmlFor="person-select">Select Runner</Label>
                  <Select
                    onValueChange={setSelectedPerson}
                    value={selectedPerson}
                  >
                    <SelectTrigger id="person-select">
                      <SelectValue placeholder="-- Select person --" />
                    </SelectTrigger>
                    <SelectContent className="z-50">
                      {people.map((p) => (
                        <SelectItem key={p} value={p}>
                          {p}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Selected Person Detailed Metrics & Chart */}
                {selectedPerson && (
                  <div className="space-y-6 pt-4">
                    {/* Detailed Metrics List (Tabular Look) */}
                    <MetricsList
                      title={`${selectedPerson}'s Key Statistics`}
                      data={[
                        {
                          label: "Total Runs Logged : ",
                          value: personRuns,
                          unit: "runs",
                        },
                        {
                          label: "Total Miles Run : ",
                          value: personMiles.toFixed(2),
                          unit: "miles",
                        },
                        {
                          label: "Average Distance : ",
                          value: personAvg,
                          unit: "miles",
                        },
                        {
                          label: "Longest Run : ",
                          value: personMax,
                          unit: "miles",
                        },
                      ]}
                    />

                    {/* Selected Person Chart */}
                    <div className="mt-6">
                      <h3 className="text-lg font-semibold text-gray-700 pb-2">
                        Mileage Trend for {selectedPerson}
                      </h3>
                      {personChartComponent}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </main>
  );
}
