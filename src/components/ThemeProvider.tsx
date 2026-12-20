"use client";

import React, { useEffect } from "react";

export type ThemeMode = "system" | "light" | "dark";

export function applyTheme(mode: ThemeMode) {
  const root = document.documentElement;
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const shouldBeDark = mode === "dark" || (mode === "system" && prefersDark);
  root.classList.toggle("dark", shouldBeDark);
}

export function ThemeProvider() {
  useEffect(() => {
    const getMode = (): ThemeMode => {
      try {
        const saved = localStorage.getItem("vibemate_theme");
        if (saved === "light" || saved === "dark" || saved === "system") {
          return saved;
        }
      } catch {
        // ignore
      }
      return "system";
    };

    applyTheme(getMode());

    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onSystemChange = () => {
      if (getMode() === "system") {
        applyTheme("system");
      }
    };
    const onCustomChange = () => applyTheme(getMode());

    mq.addEventListener("change", onSystemChange);
    window.addEventListener("vibemate-theme-change", onCustomChange);
    return () => {
      mq.removeEventListener("change", onSystemChange);
      window.removeEventListener("vibemate-theme-change", onCustomChange);
    };
  }, []);

  return null;
}
