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
  userName: string;
  phone: string;
  role: "GUEST" | "COMPANION";
  idType: "AADHAAR" | "PAN" | "DIGILOCKER";
  idLastFour: string;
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
    kycQueue: [
      {
        id: "KYC-104",
        userId: "usr-comp-new1",
        userName: "Siddharth Rao",
        phone: "+91 98••••4310",
        role: "COMPANION",
        idType: "DIGILOCKER",
        idLastFour: "7821",
        city: "Bengaluru",
        status: "UNDER_REVIEW",
        submittedAt: "18 mins ago",
      },
      {
        id: "KYC-103",
        userId: "usr-guest-new2",
        userName: "Ananya Kapoor",
        phone: "+91 99••••1120",
        role: "GUEST",
        idType: "AADHAAR",
        idLastFour: "4419",
        city: "Mumbai",
        status: "UNDER_REVIEW",
        submittedAt: "42 mins ago",
      },
      {
        id: "KYC-102",
        userId: "aarav-blr",
        userName: "Aarav Mehta",
        phone: "+91 98••••9012",
        role: "COMPANION",
        idType: "DIGILOCKER",
        idLastFour: "3304",
        city: "Bengaluru",
        status: "VERIFIED",
        submittedAt: "2 days ago",
      },
    ],
    sosAlerts: [
      {
        id: "SOS-201",
        userName: "Niharika M.",
        phone: "+91 98••••2201",
        bookingId: "VM-8390",
        spot: "Khan Market, Delhi NCR",
        coords: "28.6001° N, 77.2270° E",
        status: "RESOLVED",
        createdAt: "Yesterday, 7:14 PM",
      },
    ],
    users: [
      {
        id: "usr-guest-1",
        name: "Riya Sharma",
        phone: "+91 98••••3210",
        role: "GUEST",
        strikes: 0,
        isBanned: false,
      },
      {
        id: "aarav-blr",
        name: "Aarav Mehta",
        phone: "+91 98••••2233",
        role: "COMPANION",
        strikes: 0,
        isBanned: false,
      },
      {
        id: "usr-warn-9",
        name: "Karan J.",
        phone: "+91 97••••1122",
        role: "GUEST",
        strikes: 2,
        isBanned: false,
      },
    ],
    otpStore: {},
  };
}

export function getStore(): VibeMateStore {
  if (!globalForStore.__vibemateStore) {
    globalForStore.__vibemateStore = createInitialStore();
  }
  return globalForStore.__vibemateStore;
}
