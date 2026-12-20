import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  getDocsFromServer,
  orderBy,
  query,
  type DocumentData,
  type QueryDocumentSnapshot,
} from "firebase/firestore";

import type { RsvpSubmission } from "@/features/admin/types/rsvp-submission";
import { getFirestoreDatabase } from "@/infrastructure/firebase/firestore-client";
import { firestoreCollections } from "@/infrastructure/firebase/firestore-collections";

export async function deleteRsvpSubmission(submissionId: string): Promise<void> {
  if (!submissionId || submissionId.includes("/")) {
    throw new Error("Invalid RSVP submission ID.");
  }

  const database = getFirestoreDatabase();
  if (!database) {
    throw new Error("Firebase is not configured.");
  }

  // Firestore rules enforce the authorized admin's delete permission.
  await deleteDoc(doc(database, firestoreCollections.rsvpSubmissions, submissionId));
}

function convertDocument(
  document: QueryDocumentSnapshot<DocumentData>,
): RsvpSubmission {
  const data = document.data();

  return {
    id: document.id,

    fullName:
      typeof data.fullName === "string"
        ? data.fullName
        : "",

    normalizedFullName:
      typeof data.normalizedFullName === "string"
        ? data.normalizedFullName
        : "",

    email:
      typeof data.email === "string"
        ? data.email
        : "",

    phone:
      typeof data.phone === "string"
        ? data.phone
        : "",

    attendance:
      data.attendance === "declined"
        ? "declined"
        : "attending",

    recordedAttendance:
      data.attendance === "attending" || data.attendance === "declined"
        ? data.attendance
        : null,

    guestCount:
      typeof data.guestCount === "number"
        ? data.guestCount
        : 0,

    guestNames:
      Array.isArray(data.guestNames)
        ? data.guestNames.filter(
            (name): name is string =>
              typeof name === "string",
          )
        : [],

    message:
      typeof data.message === "string"
        ? data.message
        : "",

    agreementAccepted:
      data.agreementAccepted === true,

    createdAt:
      data.createdAt ?? null,

    updatedAt:
      data.updatedAt ?? null,
  };
}

export async function getRsvpSubmissions(fromServer = false): Promise<
  RsvpSubmission[]
> {
  const database =
    getFirestoreDatabase();

  if (!database) {
    throw new Error(
      "Firebase is not configured.",
    );
  }

  const rsvpQuery = query(
    collection(
      database,
      firestoreCollections.rsvpSubmissions,
    ),
    orderBy("createdAt", "desc"),
  );

  const snapshot = fromServer
    ? await getDocsFromServer(rsvpQuery)
    : await getDocs(rsvpQuery);

  return snapshot.docs.map(
    convertDocument,
  );
}
