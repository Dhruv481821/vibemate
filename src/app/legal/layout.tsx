import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Legal, Privacy, Cookies & Compliance | VibeMate",
  description:
    "Read VibeMate's DPDP Privacy Policy, Strict Platonic Terms, Cookies Policy, Copyright rules, and Business details.",
};

export default function LegalLayout({ children }: { children: React.ReactNode }) {
  return children;
}
