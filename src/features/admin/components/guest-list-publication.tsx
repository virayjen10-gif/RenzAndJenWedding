"use client";

import { useEffect, useMemo, useState } from "react";

import { publishGuestList } from "@/features/admin/repositories/admin-guests-repository";
import type { RsvpSubmission } from "@/features/admin/types/rsvp-submission";
import { getConfirmedGuestNames } from "@/features/admin/utils/confirmed-guest-names";
import { getPublicGuestList, type PublicGuestList } from "@/features/guests/repositories/public-guests-repository";
import { guestNameKey } from "@/features/guests/utils/guest-names";

interface GuestListPublicationProps {
  submissions: RsvpSubmission[];
  disabled: boolean;
}

export function GuestListPublication({ submissions, disabled }: GuestListPublicationProps) {
  const candidates = useMemo(() => getConfirmedGuestNames(submissions), [submissions]);
  const [published, setPublished] = useState<PublicGuestList | null>(null);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [basis, setBasis] = useState<PublicGuestList["basis"]>("confirmed");
  const [isLoading, setIsLoading] = useState(true);
  const [canPublish, setCanPublish] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void getPublicGuestList().then(
      (list) => {
        if (!active) return;
        setPublished(list);
        setSelected(new Set(list?.names.map(guestNameKey)));
        setBasis(list?.basis ?? "confirmed");
        setCanPublish(true);
        setIsLoading(false);
      },
      () => {
        if (!active) return;
        setError("Could not read the public guest list. Check the Firestore rules and refresh the dashboard.");
        setIsLoading(false);
      },
    );
    return () => { active = false; };
  }, []);

  const selectedNames = candidates.filter((name) => selected.has(guestNameKey(name)));
  const eligibleKeys = new Set(candidates.map(guestNameKey));
  const noLongerEligible = published?.names.filter((name) => !eligibleKeys.has(guestNameKey(name))) ?? [];
  const controlsDisabled = disabled || !canPublish || isPublishing;

  function toggleName(name: string) {
    const key = guestNameKey(name);
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
    setNotice(null);
  }

  async function handlePublish() {
    if (controlsDisabled) return;
    setIsPublishing(true);
    setError(null);
    setNotice(null);
    try {
      const list = await publishGuestList({ basis, names: selectedNames }, published);
      setPublished(list);
      setSelected(new Set(list.names.map(guestNameKey)));
      setNotice(`Published ${list.names.length} guest name${list.names.length === 1 ? "" : "s"}.`);
    } catch (error) {
      setError(error instanceof Error ? error.message : "Could not publish the guest list.");
    } finally {
      setIsPublishing(false);
    }
  }

  return (
    <section className="mt-8 border-y border-[var(--color-antique-gold)]/25 py-7">
      <h2 className="font-[family-name:var(--font-serif)] text-2xl text-[var(--color-dark-olive)]">
        Public Wedding Guest List
      </h2>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-[var(--color-charcoal)]/75">
        Select only guest names approved for public display. The public keepsake will show the selected names and their count.
        Choose verified attendees only if you have checked the names against actual attendance records.
      </p>
      {isLoading ? (
        <p className="mt-4 text-sm" role="status">Loading published guest list…</p>
      ) : (
        <>
          <p className="mt-4 text-sm">{published?.names.length ?? 0} names currently published.</p>
          {noLongerEligible.length > 0 && (
            <p className="mt-2 text-sm text-red-700">
              {noLongerEligible.length} published name(s) no longer have an eligible RSVP. Publishing your selection will remove them.
            </p>
          )}
          {canPublish && (
            <fieldset disabled={controlsDisabled} className="mt-5 space-y-4 disabled:opacity-60">
              <legend className="text-sm font-medium">Guest list basis</legend>
              <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
                <label className="flex items-center gap-2">
                  <input type="radio" name="guest-list-basis" checked={basis === "confirmed"} onChange={() => setBasis("confirmed")} />
                  Confirmed RSVPs
                </label>
                <label className="flex items-center gap-2">
                  <input type="radio" name="guest-list-basis" checked={basis === "attended"} onChange={() => { setBasis("attended"); setSelected(new Set()); }} />
                  Verified actual attendees
                </label>
              </div>
              <div className="flex flex-wrap items-center gap-4 text-sm">
                <span>{selectedNames.length} of {candidates.length} eligible names selected</span>
                {basis === "confirmed" && (
                  <button type="button" className="underline" onClick={() => setSelected(new Set(candidates.map(guestNameKey)))}>Select all</button>
                )}
                <button type="button" className="underline" onClick={() => setSelected(new Set())}>Clear selection</button>
              </div>
              {candidates.length === 0 ? (
                <p className="text-sm">No confirmed guest names are available.</p>
              ) : (
                <ul className="grid max-h-80 gap-2 overflow-y-auto sm:grid-cols-2 lg:grid-cols-3">
                  {candidates.map((name) => (
                    <li key={guestNameKey(name)}>
                      <label className="flex items-start gap-2 text-sm leading-6">
                        <input type="checkbox" className="mt-1.5" checked={selected.has(guestNameKey(name))} onChange={() => toggleName(name)} />
                        {name}
                      </label>
                    </li>
                  ))}
                </ul>
              )}
              <button type="button" onClick={() => void handlePublish()} className="bg-[var(--color-dark-olive)] px-4 py-2 text-sm text-white">
                {isPublishing ? "Publishing…" : "Publish selected names"}
              </button>
            </fieldset>
          )}
        </>
      )}
      {notice && <p role="status" className="mt-3 text-sm text-[var(--color-dark-olive)]">{notice}</p>}
      {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
    </section>
  );
}
