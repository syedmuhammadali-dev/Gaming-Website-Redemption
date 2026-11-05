import { describe, expect, it } from "vitest";
import { csvCell } from "./csv";

describe("csvCell", () => {
  it("quotes and escapes", () => expect(csvCell('say "hi"')).toBe('"say ""hi"""'));
  it("neutralises formula injection", () => {
    for (const bad of ["=1+1", "+cmd", "-2", "@SUM(A1)"]) expect(csvCell(bad)).toBe(`"'${bad}"`);
  });
});
