import { createClient } from "@supabase/supabase-js";
import { requireSupabasePublicEnv, requireSupabaseServiceRoleKey } from "./env";

/**
 * Server-only Supabase admin client using the service role key.
 * NEVER import this module into any Client Component or browser bundle.
 */
export function createAdminSupabaseClient() {
  if (typeof window !== "undefined") {
    throw new Error("lib/supabase/admin.ts cannot be imported or executed in the browser.");
  }

  const { url } = requireSupabasePublicEnv();
  const serviceRoleKey = requireSupabaseServiceRoleKey();

  return createClient(url, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
