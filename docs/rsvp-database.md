# Closed RSVP and public wedding guest list

The wedding RSVP repository rejects all new submissions. The public form and
RSVP deadline have been removed. Existing `rsvpSubmissions` documents remain
in place, and the dashboard still supports viewing, refreshing, filtering,
printing, and deleting individual responses with authorized access.

## Public guest list

The original RSVP attendance field represents an RSVP decision (`attending`
or `declined`). There is no check-in or actual-attendance field in the existing
model. The dashboard defaults to confirmed RSVPs. If the administrator has
verified actual attendance records, they can choose Verified actual attendees
and select the names of guests who were present and approved for publication.

The publication panel derives eligible names from the same RSVP records used by
the dashboard, including named additional guests in legacy records. Blank names
and unnamed plus-ones are omitted. Repeated names are deduplicated using a
case-insensitive, whitespace-normalized match. The newest RSVP for a primary
guest takes precedence, and an explicit decline excludes that guest, including
when listed as an additional guest elsewhere.

The public page reads only the single document `publicWeddingGuests/roster`.
This document contains exactly two fields:

| Field | Type | Value |
| --- | --- | --- |
| `basis` | string | `confirmed` or `attended` |
| `names` | array of strings | Names explicitly approved for publication |

Publication replaces this document atomically. The dashboard checks the selected
names against fresh private records and checks for concurrent publication changes.
The public guest count is the number of unique published names. Every published
name is shown in alphabetical order. An absent or empty roster has an empty state.

## Update the live Firestore rules before deploying

The live rules and the existing admin authorization predicate are not committed
in this repository. Make these targeted edits to the current rule set in
Firebase Console → Firestore Database → Rules. Preserve the existing admin
identity checks and rules for all unrelated collections.

1. In the existing `match /rsvpSubmissions/{submissionId}` block, remove the
   public create grant and set `allow create: if false;`. Preserve the existing
   admin-only read, update, and delete grants. If a broader `allow write` grants
   admin access, split it into the existing authorized update/delete grants.
   Review overlapping wildcard matches and remove any grant of RSVP creation
   or unauthorized RSVP reads. A false condition cannot override another allow.
2. Add the following match inside `match /databases/{database}/documents`.
   Replace `isAdmin()` with the exact existing authorized administrator predicate
   (or use the existing helper if it is already named `isAdmin`).

```text
match /publicWeddingGuests/roster {
  allow get: if true;
  allow create, update: if isAdmin() &&
    request.resource.data.keys().hasAll(['basis', 'names']) &&
    request.resource.data.keys().hasOnly(['basis', 'names']) &&
    request.resource.data.basis in ['confirmed', 'attended'] &&
    request.resource.data.names is list;
}
```

The public grant is for this one document only. There is no public collection
query or write grant. Firestore rules validate the top-level document shape.
The authorized publisher constructs the array exclusively from selected eligible
names, with no private RSVP fields. Firestore reads expose an entire document,
which is why the projection is stored separately from the private collection.

Ensure overlapping rules do not grant wider access, including to the projection.
Use the Firebase Rules Playground or Emulator Suite to verify:

- Anonymous and ordinary authenticated users cannot read, list, create, update,
  or delete `rsvpSubmissions` documents.
- The existing authorized administrator can still read, update, and delete
  historical RSVP records, but cannot create new ones via the web client.
- Anonymous users can get `publicWeddingGuests/roster` but cannot list the
  collection, write the roster, or read private RSVP records.
- The authorized administrator can write a valid roster. Attempts to write
  additional fields (email, phone, message, RSVP IDs, etc.) are denied.

Publish these rule changes before deploying the site. No historical RSVP data
migration, deletion, new index, or public RSVP read permission is needed.

## Publish approved guests

1. Open `/admin` and sign in with the existing authorized admin account.
2. In Public Wedding Guest List, choose the list basis. Review and select only
   names approved for public display (including verified attendance where used).
3. Click Publish selected names. An empty selection clears the public list.
4. Open the homepage using a signed-out session and navigate to Our Guests.
   Check the count, alphabetical names, and label against the approved selection.
5. If historical RSVP records are later edited or deleted, refresh the dashboard
   and review and republish the roster. The dashboard flags published names that
   are no longer eligible. The roster is a deliberately reviewed publication.

Local regression checks: `node --test tests/rsvp.test.mjs`. They use mocked
Firestore operations and never modify the live database. The live rules and
actual guest publication require the authorized administrator's deployment and
review.

References: [Firestore field access and validation](https://firebase.google.com/docs/firestore/security/rules-fields),
[Rules structure and overlapping matches](https://firebase.google.com/docs/firestore/security/rules-structure).
