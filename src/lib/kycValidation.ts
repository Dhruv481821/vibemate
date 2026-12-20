// Verhoeff algorithm tables for official 12-digit Indian Aadhaar checksum validation
const VERHOEFF_D = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  [1, 2, 3, 4, 0, 6, 7, 8, 9, 5],
  [2, 3, 4, 0, 1, 7, 8, 9, 5, 6],
  [3, 4, 0, 1, 2, 8, 9, 5, 6, 7],
  [4, 0, 1, 2, 3, 9, 5, 6, 7, 8],
  [5, 9, 8, 7, 6, 0, 4, 3, 2, 1],
  [6, 5, 9, 8, 7, 1, 0, 4, 3, 2],
  [7, 6, 5, 9, 8, 2, 1, 0, 4, 3],
  [8, 7, 6, 5, 9, 3, 2, 1, 0, 4],
  [9, 8, 7, 6, 5, 4, 3, 2, 1, 0],
];

const VERHOEFF_P = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  [1, 5, 7, 6, 2, 8, 3, 0, 9, 4],
  [5, 8, 0, 3, 7, 9, 6, 1, 4, 2],
  [8, 9, 1, 6, 0, 4, 3, 5, 2, 7],
  [9, 4, 5, 3, 1, 2, 6, 8, 7, 0],
  [4, 2, 8, 6, 5, 7, 3, 9, 0, 1],
  [2, 7, 9, 3, 8, 0, 6, 4, 1, 5],
  [7, 0, 4, 6, 9, 1, 3, 2, 5, 8],
];

export function isValidAadhaar(raw: string): boolean {
  const digits = raw.replace(/\s+/g, "");
  if (!/^[2-9][0-9]{11}$/.test(digits)) return false;
  // Reject repeated/trivial sequences like 222222222222
  if (/^(\d)\1{11}$/.test(digits)) return false;

  let c = 0;
  const reversed = digits.split("").reverse().map(Number);
  for (let i = 0; i < reversed.length; i++) {
    c = VERHOEFF_D[c][VERHOEFF_P[i % 8][reversed[i]]];
  }
  return c === 0;
}

export function isValidPan(raw: string): boolean {
  const pan = raw.trim().toUpperCase();
  return /^[A-Z]{5}[0-9]{4}[A-Z]$/.test(pan);
}

export function validateGovernmentId(params: {
  idType: "AADHAAR" | "PAN" | "DIGILOCKER";
  idNumber: string;
}): { valid: boolean; maskedLastFour: string; error?: string } {
  const clean = params.idNumber.trim().replace(/\s+/g, "");

  if (params.idType === "AADHAAR") {
    if (!isValidAadhaar(clean)) {
      return {
        valid: false,
        maskedLastFour: "",
        error:
          "Invalid 12-digit Aadhaar number (failed Verhoeff checksum). Please enter a genuine Aadhaar number.",
      };
    }
    return { valid: true, maskedLastFour: clean.slice(-4) };
  }

  if (params.idType === "PAN") {
    const upper = clean.toUpperCase();
    if (!isValidPan(upper)) {
      return {
        valid: false,
        maskedLastFour: "",
        error: "Invalid PAN format. Expected 10 characters like ABCDE1234F.",
      };
    }
    return { valid: true, maskedLastFour: upper.slice(-4) };
  }

  // DigiLocker Reference / Aadhaar-linked ID
  if (clean.length < 8) {
    return {
      valid: false,
      maskedLastFour: "",
      error: "Please enter a valid DigiLocker URI / Aadhaar-linked ID (min 8 characters).",
    };
  }
  return { valid: true, maskedLastFour: clean.slice(-4) };
}
