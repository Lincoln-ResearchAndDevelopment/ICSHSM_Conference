import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "ICSHSM 2026",
  description:
    "1st International Conference on Sustainable Healthcare and Health Systems Management (ICSHSM) 2026",
  // Use the local favicon.ico that already exists in /app — eliminates
  // two remote HTTP round-trips to the slow WordPress server on every page load.
  icons: {
    icon: "/logo.png",
    apple: "/logo.png",
  },
};

import { SettingsProvider } from "@/lib/context/SettingsContext";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${plusJakartaSans.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
      </head>
      <body className="min-h-full flex flex-col">
        <SettingsProvider>
          {children}
        </SettingsProvider>
      </body>
    </html>
  );
}
