export function guestNameKey(name: string): string {
  return name.normalize("NFC").trim().replace(/\s+/g, " ").toLocaleLowerCase("en-PH");
}

export function uniqueGuestNames(names: readonly string[]): string[] {
  const unique = new Map<string, string>();

  for (const name of names) {
    const displayName = name.trim().replace(/\s+/g, " ");
    const key = guestNameKey(displayName);
    if (key && !unique.has(key)) {
      unique.set(key, displayName);
    }
  }

  return [...unique.values()].sort((first, second) =>
    first.localeCompare(second, "en-PH", { sensitivity: "base" }),
  );
}
