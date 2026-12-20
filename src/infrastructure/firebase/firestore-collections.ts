// Central list of Firestore collection names.
//
// This avoids typing raw collection strings in many files.

export const firestoreCollections = {
  rsvpSubmissions: "rsvpSubmissions",
  publicWeddingGuests: "publicWeddingGuests",
} as const;
