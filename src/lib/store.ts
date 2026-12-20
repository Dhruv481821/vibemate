import {
  BookingItem,
  ChatMessage,
  COMPANIONS,
  Companion,
  INITIAL_BOOKINGS,
  INITIAL_CHATS,
} from "@/data/companions";

export interface KycRecord {
  id: string;
  userId: string;
  companionId?: string;
  userName: string;
  phone: string;
  role: "GUEST" | "COMPANION";
  idType: "AADHAAR" | "PAN" | "DIGILOCKER";
  idLastFour: string;
  idDocUrl?: string;
  selfieUrl?: string;
  city: string;
  status: "UNDER_REVIEW" | "VERIFIED" | "REJECTED";
  submittedAt: string;
  reviewNote?: string;
}

export interface SosRecord {
  id: string;
  userName: string;
  phone: string;
  bookingId: string;
  spot: string;
  coords: string;
  status: "ACTIVE" | "RESOLVED";
  createdAt: string;
}

export interface UserModerationRecord {
  id: string;
  name: string;
  phone: string;
  role: "GUEST" | "COMPANION";
  strikes: number;
  isBanned: boolean;
}

interface VibeMateStore {
  companions: Companion[];
  bookings: BookingItem[];
  chats: Record<string, ChatMessage[]>;
  kycQueue: KycRecord[];
  sosAlerts: SosRecord[];
  users: UserModerationRecord[];
  otpStore: Record<string, { code: string; expiresAt: number }>;
}

const globalForStore = globalThis as unknown as { __vibemateStore?: VibeMateStore };

function createInitialStore(): VibeMateStore {
  return {
    companions: [...COMPANIONS],
    bookings: [...INITIAL_BOOKINGS],
    chats: { ...INITIAL_CHATS },
    kycQueue: [],
    sosAlerts: [],
    users: [],
    otpStore: {},
  };
}

export function getStore(): VibeMateStore {
  if (!globalForStore.__vibemateStore) {
    globalForStore.__vibemateStore = createInitialStore();
  }
  return globalForStore.__vibemateStore;
}
