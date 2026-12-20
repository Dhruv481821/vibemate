import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Settings, Privacy & Safety Rules | VibeMate",
  description:
    "Manage VibeMate privacy controls, discreet notifications, DPDP data deletion, and community safety rules.",
};

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
