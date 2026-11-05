import { describe, expect, it } from "vitest";
import { slugify } from "./slug";

describe("slugify", () => {
  it("makes url-safe slugs", () => expect(slugify("  Free Fire: OB45 Update!  ")).toBe("free-fire-ob45-update"));
  it("strips accents", () => expect(slugify("Café Événement")).toBe("cafe-evenement"));
  it("returns empty for symbols only", () => expect(slugify("!!!")).toBe(""));
});
