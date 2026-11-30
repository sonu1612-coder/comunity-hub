import { describe, it, expect } from "vitest";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { requireSupabaseServiceRoleKey } from "@/lib/supabase/env";

describe("Supabase admin client security boundary", () => {
  it("throws when executed in a browser environment (jsdom)", () => {
    expect(typeof window).toBe("object");
    expect(() => requireSupabaseServiceRoleKey()).toThrow(
      /must never be accessed in client code/i
    );
    expect(() => createAdminSupabaseClient()).toThrow(
      /cannot be imported or executed in the browser/i
    );
  });
});
