import { doc, getDocFromServer } from "firebase/firestore";

import { uniqueGuestNames } from "@/features/guests/utils/guest-names";
import { getFirestoreDatabase } from "@/infrastructure/firebase/firestore-client";
import { firestoreCollections } from "@/infrastructure/firebase/firestore-collections";

export interface PublicGuestList {
  basis: "confirmed" | "attended";
  names: string[];
}

export function publicGuestListReference() {
  const database = getFirestoreDatabase();
  if (!database) throw new Error("Firebase is not configured.");

  return doc(database, firestoreCollections.publicWeddingGuests, "roster");
}

export function parsePublicGuestList(data: Record<string, unknown>): PublicGuestList {
  if (
    (data.basis !== "confirmed" && data.basis !== "attended") ||
    !Array.isArray(data.names) ||
    !data.names.every((name): name is string => typeof name === "string") ||
    Object.keys(data).length !== 2
  ) {
    throw new Error("Invalid public guest list.");
  }

  return { basis: data.basis, names: uniqueGuestNames(data.names) };
}

export async function getPublicGuestList(): Promise<PublicGuestList | null> {
  const snapshot = await getDocFromServer(publicGuestListReference());
  return snapshot.exists() ? parsePublicGuestList(snapshot.data()) : null;
}
