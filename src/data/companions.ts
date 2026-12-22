export type CategoryId =
  | "all"
  | "coffee"
  | "movies"
  | "events"
  | "gaming"
  | "tour";

export interface CategoryOption {
  id: CategoryId;
  label: string;
}

export const CATEGORIES: CategoryOption[] = [
  { id: "all", label: "All Vibes" },
  { id: "coffee", label: "Coffee & Talk" },
  { id: "movies", label: "Movies" },
  { id: "events", label: "Weddings & +1" },
  { id: "gaming", label: "Gaming" },
  { id: "tour", label: "City Guide" },
];

export const OCCASIONS = [
  "All Occasions",
  "Coffee & Talk",
  "Wedding / Family +1",
  "Concert / Stand-Up",
  "Movie & Mall",
  "New-in-Town Guide",
  "Gym / City Walk",
] as const;

export const CITIES = [
  "All Cities",
  "Bengaluru",
  "Mumbai",
  "Delhi NCR",
  "Haryana",
  "Punjab",
  "Uttar Pradesh",
  "Uttarakhand",
  "Pune",
  "Hyderabad",
  "Jaipur",
  "Chandigarh",
  "Ahmedabad",
  "Chennai",
  "Kolkata",
  "Goa",
] as const;

export interface CompanionReview {
  id: string;
  author: string;
  rating: number;
  date: string;
  tag: string;
  comment: string;
}

export interface Companion {
  id: string;
  name: string;
  age: number;
  city: string;
  area: string;
  headline: string;
  bio: string;
  introGreeting?: string;
  hourlyRate: number;
  rating: number;
  reviewCount: number;
  reliabilityScore: number;
  availableNow: boolean;
  verifiedId: boolean;
  selfieVerified: boolean;
  kycStatus?: "UNDER_REVIEW" | "VERIFIED" | "REJECTED";
  languages: string[];
  categories: CategoryId[];
  interests: string[];
  photos: string[];
  publicSpots: string[];
  reviews: CompanionReview[];
  billRule: "Split / Dutch" | "Guest Covers Basic";
}

export const COMPANIONS: Companion[] = [];

export interface BookingItem {
  id: string;
  guestUserId?: string;
  companionId: string;
  companionName: string;
  companionPhoto: string;
  city: string;
  spot: string;
  dateLabel: string;
  timeSlot: string;
  hours: number;
  totalAmount: number;
  status: "active" | "upcoming" | "completed";
  otpCode: string;
  checkedIn: boolean;
}

export const INITIAL_BOOKINGS: BookingItem[] = [];

export interface ChatMessage {
  id: string;
  sender: "user" | "companion" | "system";
  text: string;
  time: string;
}

export const INITIAL_CHATS: Record<string, ChatMessage[]> = {};

export const PLATFORM_RULES = [
  {
    title: "1. 100% Platonic Companionship",
    desc: "Coffee, movies, events, walks, and gaming only. Any sexual solicitation, inappropriate touch, or coercion leads to an instant permanent ban.",
  },
  {
    title: "2. Public Places Only",
    desc: "All meetups must happen in verified public venues (cafes, malls, theatres, parks). Private homes or hotel rooms are strictly prohibited.",
  },
  {
    title: "3. Mandatory 18+ KYC & Live Selfie",
    desc: "Both guests and companions must complete Govt ID + live selfie verification. No catfishing or sending someone else.",
  },
  {
    title: "4. In-App Only (Chat & Escrow)",
    desc: "Never share phone numbers, WhatsApp, or pay via cash/direct UPI. All payments stay in escrow until safe check-out.",
  },
  {
    title: "5. Transparent Cancellation & Punctuality",
    desc: "24h+ before = 100% refund; 6–24h = 50% refund; <6h = no refund. Over 15 mins late allows penalty-free cancellation.",
  },
  {
    title: "6. Consent, Privacy & Bill Rules",
    desc: "No photos, videos, or audio recordings without explicit consent. Bill splitting (Dutch vs Guest Covers) is locked before booking.",
  },
  {
    title: "7. Zero-Tolerance & 3-Strike Policy",
    desc: "Harassment, fake IDs, or off-platform scams result in immediate permanent ban. Minor conduct issues follow a strict 3-strike deactivation.",
  },
];
