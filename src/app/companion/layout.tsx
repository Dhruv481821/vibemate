import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Companion Portal & Escrow Wallet | VibeMate",
  description:
    "Manage booking requests, availability, Featured Boost, and 80/20 escrow payouts on VibeMate.",
};

export default function CompanionLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
