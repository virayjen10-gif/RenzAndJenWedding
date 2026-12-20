import type { RsvpSubmission } from "@/features/admin/types/rsvp-submission";
import { guestNameKey, uniqueGuestNames } from "@/features/guests/utils/guest-names";

export function getConfirmedGuestNames(submissions: readonly RsvpSubmission[]): string[] {
  // The admin query returns newest responses first. A later response supersedes
  // an earlier response for the same primary guest.
  const latest = new Map<string, RsvpSubmission>();
  for (const submission of submissions) {
    const key = guestNameKey(submission.fullName);
    if (key && !latest.has(key)) latest.set(key, submission);
  }

  const names: string[] = [];
  for (const submission of latest.values()) {
    if (submission.recordedAttendance !== "attending") continue;

    names.push(submission.fullName);
    for (const name of submission.guestNames) {
      const ownResponse = latest.get(guestNameKey(name));
      if (!ownResponse || ownResponse.recordedAttendance === "attending") {
        names.push(name);
      }
    }
  }

  return uniqueGuestNames(names);
}
