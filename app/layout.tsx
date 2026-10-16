import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "ReplyKind — SSA Reply Practice", description: "A private synthetic practice workspace for understanding and rehearsing a response to an SSA-style notice." };
export default function RootLayout({children}: Readonly<{children: React.ReactNode}>) { return <html lang="en"><body>{children}</body></html>; }
