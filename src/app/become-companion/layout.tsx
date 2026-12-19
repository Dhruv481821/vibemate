import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Become a Verified Companion | VibeMate",
  description:
    "Apply to join VibeMate as an 18+ KYC-verified platonic companion and earn 80% escrow-protected payouts.",
};

export default function BecomeCompanionLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
