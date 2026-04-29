import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AttendTrack - Attendance Tracking System",
  description: "Geofence-based attendance tracking system with leave management, regularization, and admin controls",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
