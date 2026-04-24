import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "CarWatch — Intelligent Car Discovery",
    template: "%s | CarWatch",
  },
  description:
    "CarWatch helps you find your perfect car through a guided preference flow. Get a personalized shortlist of 3–5 vehicles in under 7 minutes.",
  keywords: ["car discovery", "car recommendation", "buy car india", "car shortlist", "vehicle finder"],
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: process.env.NEXT_PUBLIC_APP_URL,
    siteName: "CarWatch",
    title: "CarWatch — Intelligent Car Discovery",
    description: "Find your perfect car in minutes with our guided preference engine.",
  },
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"),
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ClerkProvider>
      <html lang="en">
        <body>
          {children}
        </body>
      </html>
    </ClerkProvider>
  );
}
