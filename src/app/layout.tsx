// app/layout.tsx
import "./globals.css";
import { ReactNode } from "react";

export const metadata = { title: "CSV Runner Dashboard" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <main className="p-6 max-w-6xl mx-auto">{children}</main>
      </body>
    </html>
  );
}
