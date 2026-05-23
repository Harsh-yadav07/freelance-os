import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { GlowBackground } from "@/components/ui/glow-background";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "FreelanceOS",
    template: "%s | FreelanceOS",
  },
  description:
    "A premium operating system for freelancers. Track clients, projects, notes, and follow-ups in one calm workspace.",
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
      <body className="min-h-full font-sans text-zinc-100">
        <GlowBackground>{children}</GlowBackground>
      </body>
    </html>
  );
}
