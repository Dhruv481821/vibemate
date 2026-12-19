import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Masks phone numbers (10-digit Indian numbers, +91, etc.) and @handles / URLs
 * to enforce in-app only communication rules.
 */
export function maskSensitiveText(text: string): { masked: string; didMask: boolean } {
  let didMask = false;
  let masked = text;

  const phoneRegex = /(?:\+91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}|\b\d{10}\b/g;
  if (phoneRegex.test(masked)) {
    didMask = true;
    masked = masked.replace(phoneRegex, "[masked-number]");
  }

  const handleRegex = /@[a-zA-Z0-9._]{3,}/g;
  if (handleRegex.test(masked)) {
    didMask = true;
    masked = masked.replace(handleRegex, "[masked-handle]");
  }

  return { masked, didMask };
}
