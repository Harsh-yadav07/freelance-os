import type { Metadata } from "next";
import { LandingPage } from "@/components/landing-page";

export const metadata: Metadata = {
  title: "FreelanceOS — Workspace for freelancers",
  description: "Keep client work organized and moving with one focused dashboard.",
};

export default function HomePage() {
  return <LandingPage />;
}
