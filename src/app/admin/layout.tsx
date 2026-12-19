import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin & Live SOS Safety Ops | VibeMate",
  description:
    "Protected VibeMate Admin portal for KYC approvals, Live SOS monitoring, moderation, and revenue analytics.",
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return children;
}
