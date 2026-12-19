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
  { id: "events", label: "Events & +1" },
  { id: "gaming", label: "Gaming" },
  { id: "tour", label: "City Walk" },
];

export const CITIES = ["All Cities", "Bengaluru", "Mumbai", "Delhi NCR"] as const;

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
  city: "Bengaluru" | "Mumbai" | "Delhi NCR";
  area: string;
  headline: string;
  bio: string;
  hourlyRate: number;
  rating: number;
  reviewCount: number;
  reliabilityScore: number;
  availableNow: boolean;
  verifiedId: boolean;
  selfieVerified: boolean;
  languages: string[];
  categories: CategoryId[];
  interests: string[];
  photos: string[];
  publicSpots: string[];
  reviews: CompanionReview[];
  billRule: "Split / Dutch" | "Guest Covers Basic";
}

export const COMPANIONS: Companion[] = [
  {
    id: "aarav-blr",
    name: "Aarav Mehta",
    age: 26,
    city: "Bengaluru",
    area: "Indiranagar",
    headline: "Product designer, specialty coffee nerd & calm listener",
    bio: "Moved to Bengaluru 4 years ago. Whether you want someone to debate indie films over pour-over coffee, explore bookstores on Church Street, or need a respectful +1 for an art gallery opening — I keep things easygoing, punctual, and zero-awkwardness.",
    hourlyRate: 899,
    rating: 4.9,
    reviewCount: 42,
    reliabilityScore: 99,
    availableNow: true,
    verifiedId: true,
    selfieVerified: true,
    languages: ["English", "Hindi"],
    categories: ["coffee", "movies", "tour"],
    interests: ["Specialty Coffee", "A24 Films", "Bookstores", "Photography"],
    photos: [
      "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=600&q=75&fm=webp",
      "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=600&q=75&fm=webp",
      "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=600&q=75&fm=webp",
    ],
    publicSpots: [
      "Third Wave Coffee, 100ft Rd",
      "Blossoms Book House, Church St",
      "PVR Director's Cut, Phoenix",
    ],
    billRule: "Split / Dutch",
    reviews: [
      {
        id: "r1",
        author: "Riya S.",
        rating: 5,
        date: "2 days ago",
        tag: "Coffee & Talk",
        comment:
          "Super respectful and punctual. Felt like catching up with an old friend at Third Wave.",
      },
      {
        id: "r2",
        author: "Ananya K.",
        rating: 5,
        date: "1 week ago",
        tag: "Bookstore Walk",
        comment:
          "Great book recommendations and very comfortable vibe. Checked in via OTP right on time.",
      },
    ],
  },
  {
    id: "kabir-bom",
    name: "Kabir Malhotra",
    age: 27,
    city: "Mumbai",
    area: "Bandra West",
    headline: "Architect & reliable +1 for weddings, dinners & gallery nights",
    bio: "Well-spoken, well-dressed, and great at reading the room. I regularly accompany clients to family functions, corporate mixers, and stand-up comedy shows in Bandra/Lower Parel so you never have to walk in solo.",
    hourlyRate: 1199,
    rating: 4.95,
    reviewCount: 61,
    reliabilityScore: 100,
    availableNow: true,
    verifiedId: true,
    selfieVerified: true,
    languages: ["English", "Hindi", "Punjabi"],
    categories: ["events", "coffee", "movies"],
    interests: ["Architecture", "Stand-up Comedy", "Art Galleries", "Jazz"],
    photos: [
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=75&fm=webp",
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=600&q=75&fm=webp",
      "https://images.unsplash.com/photo-1480455624313-e29b44bbfde1?auto=format&fit=crop&w=600&q=75&fm=webp",
    ],
    publicSpots: [
      "Subko Cacao, Bandra",
      "Jio World Drive, BKC",
      "Habitat Comedy Club, Khar",
    ],
    billRule: "Guest Covers Basic",
    reviews: [
      {
        id: "r3",
        author: "Meera D.",
        rating: 5,
        date: "3 days ago",
        tag: "Event +1",
        comment:
          "Saved me from endless awkward questions at my cousin's reception. Thorough gentleman.",
      },
    ],
  },
  {
    id: "rohan-del",
    name: "Rohan Verma",
    age: 25,
    city: "Delhi NCR",
    area: "Hauz Khas / Saket",
    headline: "Foodie, heritage walker & cricket/gaming buddy",
    bio: "Know every hidden cafe in Khan Market and Champa Gali. Happy to team up for bowling, arcade nights, IMAX blockbusters, or a relaxed evening walk around Lodhi Garden.",
    hourlyRate: 799,
    rating: 4.85,
    reviewCount: 29,
    reliabilityScore: 97,
    availableNow: false,
    verifiedId: true,
    selfieVerified: true,
    languages: ["Hindi", "English"],
    categories: ["tour", "gaming", "coffee"],
    interests: ["Street Food", "Bowling & Arcade", "Lodhi Walks", "Cricket"],
    photos: [
      "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=600&q=75&fm=webp",
      "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=600&q=75&fm=webp",
    ],
    publicSpots: [
      "Blue Tokai, Saket",
      "Select Citywalk Mall",
      "Lodhi Art District",
    ],
    billRule: "Split / Dutch",
    reviews: [
      {
        id: "r4",
        author: "Tanya R.",
        rating: 5,
        date: "5 days ago",
        tag: "City Walk",
        comment:
          "Clicked amazing photos at Lodhi Art District and knew the best momo spots nearby!",
      },
    ],
  },
  {
    id: "dev-blr",
    name: "Devansh Nair",
    age: 24,
    city: "Bengaluru",
    area: "Koramangala",
    headline: "Board games, co-op gaming & late-afternoon filter coffee",
    bio: "If you hate going to board-game cafes alone or want someone to watch the latest anime/sci-fi release with, I'm your guy. Calm energy, zero judgement, 100% platonic.",
    hourlyRate: 699,
    rating: 4.88,
    reviewCount: 34,
    reliabilityScore: 98,
    availableNow: true,
    verifiedId: true,
    selfieVerified: true,
    languages: ["English", "Malayalam", "Hindi"],
    categories: ["gaming", "movies", "coffee"],
    interests: ["Board Games", "Anime", "PlayStation", "Filter Coffee"],
    photos: [
      "https://images.unsplash.com/photo-1534030347209-467a5b0ad3e6?auto=format&fit=crop&w=600&q=75&fm=webp",
      "https://images.unsplash.com/photo-1513956589380-bad6acb9b9d4?auto=format&fit=crop&w=600&q=75&fm=webp",
    ],
    publicSpots: [
      "Dialogs Cafe, Koramangala",
      "Play Arena, Sarjapur",
      "Nexus Mall Food Court",
    ],
    billRule: "Split / Dutch",
    reviews: [
      {
        id: "r5",
        author: "Sneha P.",
        rating: 5,
        date: "1 week ago",
        tag: "Gaming",
        comment: "Beat me 3-1 at Catan and still taught me the strategy. Super fun afternoon.",
      },
    ],
  },
  {
    id: "vivaan-del",
    name: "Vivaan Kapoor",
    age: 28,
    city: "Delhi NCR",
    area: "Connaught Place",
    headline: "Corporate consultant, museum hoppers & concert companion",
    bio: "Great for evening museum visits, live acoustic gigs, or just venting about work over chai. Respectful boundaries, verified DigiLocker ID, and clear communication always.",
    hourlyRate: 1099,
    rating: 4.92,
    reviewCount: 51,
    reliabilityScore: 99,
    availableNow: true,
    verifiedId: true,
    selfieVerified: true,
    languages: ["English", "Hindi"],
    categories: ["events", "tour", "coffee"],
    interests: ["Live Music", "Museums", "Mentorship", "Chai"],
    photos: [
      "https://images.unsplash.com/photo-1504257432389-52343af06ae3?auto=format&fit=crop&w=600&q=75&fm=webp",
      "https://images.unsplash.com/photo-1463453091185-61582044d556?auto=format&fit=crop&w=600&q=75&fm=webp",
    ],
    publicSpots: [
      "Cha Bar, Connaught Place",
      "Khan Market",
      "National Gallery of Modern Art",
    ],
    billRule: "Split / Dutch",
    reviews: [
      {
        id: "r6",
        author: "Niharika M.",
        rating: 5,
        date: "4 days ago",
        tag: "Coffee & Talk",
        comment: "Very articulate and thoughtful conversation. Felt completely safe.",
      },
    ],
  },
];

export interface BookingItem {
  id: string;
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

export const INITIAL_BOOKINGS: BookingItem[] = [
  {
    id: "VM-8492",
    companionId: "aarav-blr",
    companionName: "Aarav Mehta",
    companionPhoto:
      "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=320&q=75&fm=webp",
    city: "Bengaluru",
    spot: "Third Wave Coffee, 100ft Rd",
    dateLabel: "Today",
    timeSlot: "4:00 PM – 6:00 PM",
    hours: 2,
    totalAmount: 1978,
    status: "active",
    otpCode: "4829",
    checkedIn: false,
  },
  {
    id: "VM-8410",
    companionId: "kabir-bom",
    companionName: "Kabir Malhotra",
    companionPhoto:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=320&q=75&fm=webp",
    city: "Mumbai",
    spot: "Subko Cacao, Bandra",
    dateLabel: "Sat, 21 Dec",
    timeSlot: "6:30 PM – 9:30 PM",
    hours: 3,
    totalAmount: 3957,
    status: "upcoming",
    otpCode: "7315",
    checkedIn: false,
  },
];

export interface ChatMessage {
  id: string;
  sender: "user" | "companion" | "system";
  text: string;
  time: string;
}

export const INITIAL_CHATS: Record<string, ChatMessage[]> = {
  "aarav-blr": [
    {
      id: "m1",
      sender: "system",
      text: "Escrow confirmed for Third Wave Coffee, Indiranagar. Phone numbers & social handles are auto-masked for your safety.",
      time: "2:15 PM",
    },
    {
      id: "m2",
      sender: "companion",
      text: "Hey! Looking forward to our coffee meetup at 4 PM. I'll be wearing an olive linen shirt near the outdoor seating.",
      time: "2:18 PM",
    },
    {
      id: "m3",
      sender: "user",
      text: "Sounds great! Reaching around 3:55 PM.",
      time: "2:21 PM",
    },
  ],
  "kabir-bom": [
    {
      id: "m4",
      sender: "system",
      text: "Booking confirmed for Sat, 21 Dec. Remember: Public places only & 100% platonic.",
      time: "Yesterday",
    },
    {
      id: "m5",
      sender: "companion",
      text: "Hi! Let me know if you prefer formal or smart-casual attire for the gallery evening.",
      time: "Yesterday",
    },
  ],
};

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
