import { describe, expect, it } from "vitest";

import { parseGuestImportRows } from "./import";

describe("parseGuestImportRows", () => {
  it("skips a Swedish header row and trims cells", () => {
    expect(
      parseGuestImportRows(`Hushåll,Förnamn,Efternamn,E-post,Specialkost
Familjen Svensson, Anna , Svensson, anna@example.com, vegetarian`),
    ).toEqual([
      {
        household: "Familjen Svensson",
        firstName: "Anna",
        lastName: "Svensson",
        email: "anna@example.com",
        dietaryNotes: "vegetarian",
      },
    ]);
  });

  it("supports semicolon separated rows copied from spreadsheets", () => {
    expect(
      parseGuestImportRows(
        "Hushåll;Förnamn;Efternamn;E-post;Specialkost\nVänner;Omar;Ali;;",
      ),
    ).toEqual([
      {
        household: "Vänner",
        firstName: "Omar",
        lastName: "Ali",
        email: undefined,
        dietaryNotes: undefined,
      },
    ]);
  });

  it("ignores empty rows and keeps a usable fallback name", () => {
    expect(parseGuestImportRows("\n,Alex,,,\n")).toEqual([
      {
        household: undefined,
        firstName: "Alex",
        lastName: undefined,
        email: undefined,
        dietaryNotes: undefined,
      },
    ]);
  });
});
