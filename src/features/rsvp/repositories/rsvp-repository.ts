import type { RsvpFormValues } from "@/features/rsvp/schemas/rsvp-schema";

// Retain the repository entry point so callers always receive a closure error.
export async function createRsvpSubmission(
  values: RsvpFormValues,
): Promise<string> {
  void values;
  throw new Error("RSVP is closed.");
}
