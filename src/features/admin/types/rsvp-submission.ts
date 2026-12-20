import type { Timestamp } from "firebase/firestore";

export interface RsvpSubmission {
  id: string;

  fullName: string;
  normalizedFullName: string;

  email: string;
  phone: string;

  attendance:
    | "attending"
    | "declined";

  // Retain the actual recorded choice for public guest eligibility checks.
  recordedAttendance: "attending" | "declined" | null;

  guestCount: number;

  guestNames: string[];

  message: string;

  agreementAccepted: boolean;

  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}
