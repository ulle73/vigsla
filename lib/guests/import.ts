export interface GuestImportRow {
  household?: string;
  firstName: string;
  lastName?: string;
  email?: string;
  dietaryNotes?: string;
}

const headerNames = new Set([
  "hushåll",
  "hushall",
  "household",
  "förnamn",
  "fornamn",
  "firstname",
  "first name",
]);

export function parseGuestImportRows(raw: string): GuestImportRow[] {
  return raw
    .split(/\r?\n/)
    .map((row) => splitImportRow(row).map((cell) => cell.trim()))
    .filter((row) => row.some(Boolean))
    .filter((row, index) => index > 0 || !looksLikeHeader(row))
    .map(([household, firstName, lastName, email, dietaryNotes]) => {
      const resolvedFirstName = firstName || household || "Gäst";

      return {
        household: optionalCell(household),
        firstName: resolvedFirstName,
        lastName: optionalCell(lastName),
        email: optionalCell(email),
        dietaryNotes: optionalCell(dietaryNotes),
      };
    });
}

function splitImportRow(row: string) {
  const delimiter = row.includes(";") ? ";" : ",";

  return row.split(delimiter);
}

function looksLikeHeader(row: string[]) {
  const normalized = row.map((cell) => cell.toLowerCase());

  return normalized.some((cell) => headerNames.has(cell));
}

function optionalCell(value: string | undefined) {
  const trimmed = value?.trim();

  return trimmed ? trimmed : undefined;
}
