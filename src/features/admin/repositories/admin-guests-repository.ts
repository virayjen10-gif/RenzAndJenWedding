import { runTransaction } from "firebase/firestore";

import { getRsvpSubmissions } from "@/features/admin/repositories/admin-rsvp-repository";
import { getConfirmedGuestNames } from "@/features/admin/utils/confirmed-guest-names";
import {
  parsePublicGuestList,
  publicGuestListReference,
  type PublicGuestList,
} from "@/features/guests/repositories/public-guests-repository";
import { guestNameKey } from "@/features/guests/utils/guest-names";

export async function publishGuestList(
  selection: PublicGuestList,
  previous: PublicGuestList | null,
): Promise<PublicGuestList> {
  // Check the selection against fresh, admin-authorized RSVP records.
  const candidates = getConfirmedGuestNames(await getRsvpSubmissions(true));
  const selected = new Set(selection.names.map(guestNameKey));
  const names = candidates.filter((name) => selected.has(guestNameKey(name)));

  if (names.length !== selected.size) {
    throw new Error("The RSVP list has changed. Refresh the dashboard and review the selection again.");
  }

  const projection = parsePublicGuestList({ basis: selection.basis, names });
  const reference = publicGuestListReference();

  await runTransaction(reference.firestore, async (transaction) => {
    const snapshot = await transaction.get(reference);
    const current = snapshot.exists() ? parsePublicGuestList(snapshot.data()) : null;
    if (JSON.stringify(current) !== JSON.stringify(previous)) {
      throw new Error("The published guest list has changed. Refresh the dashboard before publishing.");
    }
    transaction.set(reference, projection);
  });

  return projection;
}
