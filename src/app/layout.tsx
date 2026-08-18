import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = { title: "Permit Operations Dashboard", description: "PL-400 Dataverse Web API dashboard" };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en" suppressHydrationWarning><body>{children}</body></html>; }
