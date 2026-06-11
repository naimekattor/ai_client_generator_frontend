import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Providers from "./providers";
import Link from "next/link";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "AI Client Generator",
  description: "Automate website audits, generate reports, and create cold emails",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900">
        <Providers>
          {/* Global Glassmorphic Header Navigation */}
          <header className="sticky top-0 z-50 w-full border-b border-slate-200 bg-white/85 backdrop-blur-md">
            <div className="mx-auto flex max-w-7xl h-16 items-center justify-between px-6">
              <div className="flex items-center gap-8">
                <Link href="/" className="flex items-center gap-2 text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                  ⚡ ClientAI
                </Link>
                <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
                  <Link href="/" className="hover:text-blue-600 transition-colors">Dashboard</Link>
                  <Link href="/leads" className="hover:text-blue-600 transition-colors">Leads</Link>
                  <Link href="/import" className="hover:text-blue-600 transition-colors">Import CSV</Link>
                  <Link href="/settings" className="hover:text-blue-600 transition-colors">Settings</Link>
                </nav>
              </div>
              <div className="flex items-center gap-4">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 ring-1 ring-inset ring-emerald-600/10">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  Active Agent
                </span>
              </div>
            </div>
          </header>
          
          <main className="flex-1">
            {children}
          </main>
        </Providers>
      </body>
    </html>
  );
}
