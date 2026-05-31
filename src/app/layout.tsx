import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import { AuthProvider } from "@/components/AuthProvider";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Taka PRD — AI PRD, Flow, ERD & Backend Generator",
  description:
    "Dari ide jadi PRD lengkap: user flow, ERD, skema tabel backend, dan SQL DDL siap pakai. Digenerate AI dalam hitungan detik.",
  keywords: [
    "PRD generator",
    "product requirements document",
    "ERD generator",
    "database schema",
    "AI PRD",
    "flow diagram",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body className={`${geistSans.variable} ${geistMono.variable}`}>
        <AuthProvider>
          <ThemeProvider>{children}</ThemeProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
