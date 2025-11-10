import Papa from "papaparse";
import { RunRow, ParsedResult } from "../types";

import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

const REQUIRED_HEADERS = ["date", "person", "miles run"];

export function normalizeHeader(h: string) {
  return h.trim().toLowerCase();
}

export function validateHeaders(headers: string[]) {
  const normalized = headers.map(normalizeHeader);
  for (const req of REQUIRED_HEADERS) {
    if (!normalized.includes(req)) {
      return { ok: false, missing: req };
    }
  }
  return { ok: true };
}

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * parseCSV - returns parsed rows and error messages
 */
export function parseCSV(text: string): Promise<ParsedResult> {
  return new Promise((resolve) => {
    Papa.parse(text, {
      header: true,
      skipEmptyLines: true,
      complete: (res) => {
        const errors: string[] = [];
        if (!res.meta || !res.meta.fields) {
          errors.push("CSV parsing failed: no headers found.");
          resolve({ rows: [], errors });
          return;
        }
        const headerValidation = validateHeaders(res.meta.fields as string[]);
        if (!headerValidation.ok) {
          errors.push(`Missing header: ${headerValidation.missing}`);
          resolve({ rows: [], errors });
          return;
        }

        const rows: RunRow[] = [];
        res.data.forEach((r: any, idx: number) => {
          const rowNum = idx + 2; // +1 for header row
          const dateRaw = r["date"] ?? r["Date"] ?? r["DATE"];
          const personRaw = r["person"] ?? r["Person"] ?? r["PERSON"];
          // Accept both "miles run" and "miles"
          const milesRaw =
            r["miles run"] ?? r["miles"] ?? r["Miles run"] ?? r["Miles"];

          if (!dateRaw) {
            errors.push(`Row ${rowNum}: missing date`);
            return;
          }
          if (!personRaw) {
            errors.push(`Row ${rowNum}: missing person`);
            return;
          }
          if (milesRaw === undefined || milesRaw === null || milesRaw === "") {
            errors.push(`Row ${rowNum}: missing miles`);
            return;
          }
          const miles = Number(milesRaw);
          if (Number.isNaN(miles)) {
            errors.push(`Row ${rowNum}: miles is not a number (${milesRaw})`);
            return;
          }

          // try to parse/normalize date (store as ISO)
          const d = new Date(dateRaw);
          if (Number.isNaN(d.getTime())) {
            errors.push(`Row ${rowNum}: invalid date (${dateRaw})`);
            return;
          }
          rows.push({
            date: d.toISOString().slice(0, 10),
            person: String(personRaw).trim(),
            miles,
          });
        });

        resolve({ rows, errors });
      },
      error: (err: { message: string }) => {
        resolve({ rows: [], errors: [err.message] });
      },
    });
  });
}
