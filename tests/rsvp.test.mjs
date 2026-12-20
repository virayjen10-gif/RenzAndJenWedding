import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { test } from "node:test";
import { createRequire } from "node:module";
import ts from "typescript";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const require = createRequire(import.meta.url);

// Exercise the actual TypeScript modules without contacting the live database.
function loadModule(relativePath, imports = {}) {
  const filename = path.resolve(import.meta.dirname, "..", relativePath);
  const { outputText } = ts.transpileModule(fs.readFileSync(filename, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.ReactJSX },
  });
  const loadedModule = { exports: {} };
  vm.runInThisContext(`(function(require, module, exports) {${outputText}\n})`, { filename })(
    (name) => Object.hasOwn(imports, name) ? imports[name] : require(name),
    loadedModule,
    loadedModule.exports,
  );
  return loadedModule.exports;
}

const schemaModule = loadModule("src/features/rsvp/schemas/rsvp-schema.ts");
const validResponse = {
  fullName: "  Juan Dela Cruz  ",
  attendance: "attending",
  agreementAccepted: true,
};

test("admin deletion targets only the selected RSVP and propagates permission failures", async () => {
  const database = {};
  const deleted = [];
  let configured = true;
  let denied = false;
  const { deleteRsvpSubmission } = loadModule("src/features/admin/repositories/admin-rsvp-repository.ts", {
    "@/infrastructure/firebase/firestore-client": { getFirestoreDatabase: () => configured ? database : null },
    "@/infrastructure/firebase/firestore-collections": {
      firestoreCollections: { rsvpSubmissions: "rsvpSubmissions" },
    },
    "firebase/firestore": {
      doc: (db, collection, id) => {
        assert.equal(db, database);
        return `${collection}/${id}`;
      },
      deleteDoc: async (reference) => {
        if (denied) throw Object.assign(new Error("Denied"), { code: "permission-denied" });
        deleted.push(reference);
      },
    },
  });
  await deleteRsvpSubmission("selected-response");
  assert.deepEqual(deleted, ["rsvpSubmissions/selected-response"]);
  await assert.rejects(deleteRsvpSubmission(""), /Invalid RSVP/);
  await assert.rejects(deleteRsvpSubmission("other/path"), /Invalid RSVP/);
  configured = false;
  await assert.rejects(deleteRsvpSubmission("selected-response"), /not configured/);
  configured = true;
  denied = true;
  await assert.rejects(deleteRsvpSubmission("another-response"), { code: "permission-denied" });
  assert.deepEqual(deleted, ["rsvpSubmissions/selected-response"]);
});

test("RSVP section renders the closure announcement without a form", () => {
  const { RsvpSection } = loadModule("src/components/sections/rsvp-section.tsx", {
    "@/components/shared/section-container": loadModule("src/components/shared/section-container.tsx"),
    "@/components/shared/section-heading": loadModule("src/components/shared/section-heading.tsx"),
  });
  const html = renderToStaticMarkup(createElement(RsvpSection));
  assert.match(html, /RSVP CLOSED/);
  assert.match(html, /Our wedding day has passed/);
  assert.doesNotMatch(html, /<form|<input|<button|deadline/);
});

test("minimal responses validate for either attendance choice; invalid responses fail", () => {
  const { rsvpSchema } = schemaModule;
  for (const attendance of ["attending", "declined"]) {
    const result = rsvpSchema.parse({ ...validResponse, attendance });
    assert.equal(result.fullName, "Juan Dela Cruz");
    assert.equal(result.attendance, attendance);
  }
  for (const invalid of [
    { fullName: "   " },
    { fullName: "A" },
    { fullName: "A".repeat(121) },
    { attendance: "maybe" },
    { attendance: undefined },
    { agreementAccepted: false },
    { agreementAccepted: undefined },
  ]) {
    assert.equal(rsvpSchema.safeParse({ ...validResponse, ...invalid }).success, false);
  }
});

test("the RSVP repository always rejects submissions without contacting Firebase", async () => {
  const { createRsvpSubmission } = loadModule("src/features/rsvp/repositories/rsvp-repository.ts", {
    "@/infrastructure/firebase/firestore-client": { getFirestoreDatabase: () => assert.fail("Firebase must not be accessed") },
    "firebase/firestore": { addDoc: () => assert.fail("RSVP must not be written") },
  });
  for (const attendance of ["attending", "declined"]) {
    await assert.rejects(createRsvpSubmission({ ...validResponse, attendance }), /RSVP is closed/);
  }
});

test("admin reads new documents and preserves historical guest details", async () => {
  const documents = [
    { ...validResponse, fullName: "New Guest", guestCount: 1 },
    { ...validResponse, fullName: "Declined Guest", attendance: "declined", guestCount: 0 },
    { ...validResponse, fullName: "Legacy Guest", guestCount: 3,
      guestNames: ["Guest Two", "Guest Three"], email: "old@example.com", message: "Hello" },
  ];
  const { getRsvpSubmissions } = loadModule("src/features/admin/repositories/admin-rsvp-repository.ts", {
    "@/infrastructure/firebase/firestore-client": { getFirestoreDatabase: () => ({}) },
    "@/infrastructure/firebase/firestore-collections": {
      firestoreCollections: { rsvpSubmissions: "rsvpSubmissions" },
    },
    "firebase/firestore": {
      collection: () => ({}), orderBy: () => ({}), query: () => ({}),
      getDocs: async () => ({ docs: documents.map((data, index) => ({ id: String(index), data: () => data })) }),
    },
  });
  const result = await getRsvpSubmissions();
  assert.equal(result[0].guestCount, 1);
  assert.deepEqual(result[0].guestNames, []);
  assert.equal(result[0].email, "");
  assert.equal(result[0].message, "");
  assert.equal(result[1].guestCount, 0);
  assert.equal(result[1].attendance, "declined");
  assert.equal(result[1].recordedAttendance, "declined");
  assert.equal(result[2].guestCount, 3);
  assert.deepEqual(result[2].guestNames, ["Guest Two", "Guest Three"]);
  assert.equal(result[2].email, "old@example.com");
});

const nameUtils = loadModule("src/features/guests/utils/guest-names.ts");
const candidateUtils = loadModule("src/features/admin/utils/confirmed-guest-names.ts", {
  "@/features/guests/utils/guest-names": nameUtils,
});

function response(fullName, recordedAttendance, guestNames = []) {
  return { fullName, recordedAttendance, guestNames, email: "private@example.com", message: "Private message" };
}

test("confirmed candidates deduplicate names, honor latest responses, exclude declines, and include legacy guests", () => {
  const candidates = candidateUtils.getConfirmedGuestNames([
    response("Declined Guest", "declined"),
    response("Zoe  Santos", "attending", ["Alice Reyes", "", "Declined Guest"]),
    response("  zoe santos  ", "attending", ["Old Guest"]),
    response("declined guest", "attending"),
    response("Alice Reyes", "attending"),
    response("Unknown status", null),
    response("Rejected Party", "declined", ["Party Guest"]),
  ]);
  assert.deepEqual(candidates, ["Alice Reyes", "Zoe Santos"]);
});

test("public guest repository reads only the names-only roster and validates its shape", async () => {
  const database = {};
  let data = { basis: "confirmed", names: ["Zoe Santos", "Alice Reyes", "alice reyes"] };
  const reads = [];
  const publicRepository = loadModule("src/features/guests/repositories/public-guests-repository.ts", {
    "@/features/guests/utils/guest-names": nameUtils,
    "@/infrastructure/firebase/firestore-client": { getFirestoreDatabase: () => database },
    "@/infrastructure/firebase/firestore-collections": { firestoreCollections: { publicWeddingGuests: "publicWeddingGuests" } },
    "firebase/firestore": {
      doc: (db, collection, id) => {
        assert.equal(db, database);
        return `${collection}/${id}`;
      },
      getDocFromServer: async (reference) => {
        reads.push(reference);
        return { exists: () => data !== null, data: () => data };
      },
    },
  });
  assert.deepEqual(await publicRepository.getPublicGuestList(), { basis: "confirmed", names: ["Alice Reyes", "Zoe Santos"] });
  data = null;
  assert.equal(await publicRepository.getPublicGuestList(), null);
  data = { basis: "confirmed", names: ["Alice Reyes"], email: "private@example.com" };
  await assert.rejects(publicRepository.getPublicGuestList(), /Invalid public guest list/);
  assert.deepEqual(reads, Array(3).fill("publicWeddingGuests/roster"));
});

test("publishing writes only approved eligible names and refuses stale or declined selections", async () => {
  const publicRepository = loadModule("src/features/guests/repositories/public-guests-repository.ts", {
    "@/features/guests/utils/guest-names": nameUtils,
    "@/infrastructure/firebase/firestore-client": { getFirestoreDatabase: () => ({}) },
    "@/infrastructure/firebase/firestore-collections": { firestoreCollections: { publicWeddingGuests: "publicWeddingGuests" } },
    "firebase/firestore": { doc: () => ({ firestore: {} }) },
  });
  let current = null;
  const writes = [];
  const { publishGuestList } = loadModule("src/features/admin/repositories/admin-guests-repository.ts", {
    "@/features/admin/repositories/admin-rsvp-repository": { getRsvpSubmissions: async (fromServer) => {
      assert.equal(fromServer, true);
      return [response("Alice Reyes", "attending"), response("Zoe Santos", "attending"), response("Declined Guest", "declined")];
    } },
    "@/features/admin/utils/confirmed-guest-names": candidateUtils,
    "@/features/guests/repositories/public-guests-repository": publicRepository,
    "@/features/guests/utils/guest-names": nameUtils,
    "firebase/firestore": { runTransaction: async (_db, run) => run({
      get: async () => ({ exists: () => current !== null, data: () => current }),
      set: (_ref, projection) => { writes.push(projection); current = projection; },
    }) },
  });
  const approved = { basis: "confirmed", names: ["Zoe Santos"] };
  assert.deepEqual(await publishGuestList(approved, null), approved);
  assert.deepEqual(writes, [approved]);
  await assert.rejects(publishGuestList({ basis: "confirmed", names: ["Declined Guest"] }, approved), /RSVP list has changed/);
  await assert.rejects(publishGuestList({ basis: "confirmed", names: ["Alice Reyes"] }, null), /published guest list has changed/);
  const attended = { basis: "attended", names: ["Alice Reyes"] };
  assert.deepEqual(await publishGuestList(attended, approved), attended);
  assert.deepEqual(await publishGuestList({ basis: "confirmed", names: [] }, attended), { basis: "confirmed", names: [] });
  assert.equal(writes.length, 3);
});

test("guest section shows all names, the appropriate count and label, and each fallback state", () => {
  const sectionContainer = loadModule("src/components/shared/section-container.tsx");
  const sectionHeading = loadModule("src/components/shared/section-heading.tsx");
  function render(state) {
    const { WeddingGuestsSection } = loadModule("src/components/sections/wedding-guests-section.tsx", {
      react: { useEffect: () => {}, useState: () => [state] },
      "framer-motion": { useReducedMotion: () => true, motion: {
        div: ({ children, className }) => createElement("div", { className }, children),
      } },
      "@/components/shared/section-container": sectionContainer,
      "@/components/shared/section-heading": sectionHeading,
      "@/features/guests/repositories/public-guests-repository": { getPublicGuestList: () => assert.fail("No live database access") },
    });
    return renderToStaticMarkup(createElement(WeddingGuestsSection));
  }
  const names = ["Alice Reyes", "Benedict Long-Surname Example", "Zoe Santos"];
  const confirmed = render({ status: "ready", list: { basis: "confirmed", names } });
  assert.match(confirmed, /3 Confirmed Guests/);
  assert.match(confirmed, /id="guests"/);
  assert.match(confirmed, /grid-cols-1/);
  assert.match(confirmed, /min-\[380px\]:grid-cols-2/);
  assert.match(confirmed, /wrap-break-word/);
  assert.deepEqual([...confirmed.matchAll(/<li[^>]*>([^<]+)<\/li>/g)].map((match) => match[1]), names);
  assert.doesNotMatch(confirmed, /<button/);
  assert.match(render({ status: "ready", list: { basis: "attended", names: ["Alice Reyes"] } }), /1 Guest<\/p>/);
  assert.match(render({ status: "ready", list: null }), /awaiting publication/);
  assert.match(render({ status: "ready", list: { basis: "confirmed", names: [] } }), /awaiting publication/);
  assert.match(render({ status: "loading" }), /Loading our guest list/);
  assert.match(render({ status: "error" }), /temporarily unavailable/);
});

test("both navigation menus omit the removed guest and RSVP anchors", () => {
  const { navigationItems } = loadModule("src/config/navigation.config.ts");
  assert.ok(navigationItems.every((item) => item.href !== "#guests" && item.href !== "#rsvp"));
});
