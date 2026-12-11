import "./globals.css";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { ThemeProvider } from "@/src/providers/ThemeProvider";
import SessionProvider from "../providers/SessionProvider";
import { Toaster } from "../components/ui/toaster";
import NavProgress from "../components/app/NavProgress";
import { Suspense } from "react";
import { cn } from "@/src/lib/utils";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "TaskTrove", template: "%s · TaskTrove" },
  description:
    "All your tasks in one place. TaskTrove brings Google Tasks, Microsoft To Do and Notion together with your own tasks, a dashboard, calendar and analytics. Free to use.",
  openGraph: {
    title: "TaskTrove · All your tasks. One place.",
    description: "Bring Google Tasks, Microsoft To Do and Notion into one free task manager.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={cn(inter.className)} suppressHydrationWarning>
      <body className="min-h-screen">
        <SessionProvider>
          <ThemeProvider>
            <Suspense>
              <NavProgress />
            </Suspense>
            {children}
            <Toaster />
          </ThemeProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
