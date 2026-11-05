import { describe, expect, it } from "vitest";
import { articleSchema, redeemCodeSchema } from "./validation";

const baseArticle = { title: "A valid title", slug: "a-valid-title", content: "x".repeat(40), status: "DRAFT" };

describe("articleSchema", () => {
  it("accepts a minimal draft", () => expect(articleSchema.safeParse(baseArticle).success).toBe(true));
  it("rejects bad slugs", () => expect(articleSchema.safeParse({ ...baseArticle, slug: "Bad Slug!" }).success).toBe(false));
  it("only allows https image and canonical URLs", () => {
    expect(articleSchema.safeParse({ ...baseArticle, ogImageUrl: "javascript:alert(1)" }).success).toBe(false);
    expect(articleSchema.safeParse({ ...baseArticle, featuredImage: "http://example.com/a.png" }).success).toBe(false);
    expect(articleSchema.safeParse({ ...baseArticle, canonicalUrl: "https://example.com/a" }).success).toBe(true);
  });
  it("rejects unknown statuses", () => expect(articleSchema.safeParse({ ...baseArticle, status: "ARCHIVED" }).success).toBe(false));
});

describe("redeemCodeSchema", () => {
  const code = { gameId: "cjld2cjxh0000qzrmn831i7rn", code: "ABC123", title: "Launch code", description: "Described in detail here.", status: "ACTIVE", verificationStatus: "UNVERIFIED" };
  it("accepts a valid code", () => expect(redeemCodeSchema.safeParse(code).success).toBe(true));
  it("rejects a non-https-looking source", () => expect(redeemCodeSchema.safeParse({ ...code, sourceReference: "not a url" }).success).toBe(false));
});
