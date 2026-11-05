import { describe, expect, it } from "vitest";
import { can, isStaff, permissions } from "./permissions";

describe("permissions", () => {
  it("gives public users no admin permissions", () => {
    for (const permission of permissions) expect(can("USER", permission)).toBe(false);
    expect(isStaff("USER")).toBe(false);
    expect(can(undefined, "dashboard:view")).toBe(false);
  });
  it("lets SUPER_ADMIN do everything", () => {
    for (const permission of permissions) expect(can("SUPER_ADMIN", permission)).toBe(true);
  });
  it("keeps staff management and permanent code deletion to SUPER_ADMIN", () => {
    expect(can("ADMIN", "admins:manage")).toBe(false);
    expect(can("ADMIN", "codes:delete")).toBe(false);
    expect(can("EDITOR", "admins:manage")).toBe(false);
  });
  it("limits editors to content and moderators to community work", () => {
    expect(can("EDITOR", "content:write")).toBe(true);
    expect(can("EDITOR", "giveaways:manage")).toBe(false);
    expect(can("EDITOR", "users:moderate")).toBe(false);
    expect(can("MODERATOR", "reports:moderate")).toBe(true);
    expect(can("MODERATOR", "content:write")).toBe(false);
    expect(can("MODERATOR", "rewards:manage")).toBe(false);
  });
});
