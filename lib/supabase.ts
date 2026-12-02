import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let publicClient: SupabaseClient | null | undefined;
let adminClient: SupabaseClient | null | undefined;

function validUrl(value: string | undefined) {
  return Boolean(value && value.startsWith("http"));
}

/**
 * Public Supabase client for server-side reads.
 * The publishable key is intended to be visible to the browser in Supabase;
 * all privileged writes use the service-role client below.
 */
export function getSupabase(): SupabaseClient | null {
  if (publicClient !== undefined) return publicClient;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  publicClient = validUrl(url) && key
    ? createClient(url!, key, {
        auth: { autoRefreshToken: false, persistSession: false },
      })
    : null;

  return publicClient;
}

/**
 * Optional service-role client. It is only required for writes when RLS is
 * enabled (registrations, checkout and admin inventory actions).
 */
export function getSupabaseAdmin(): SupabaseClient | null {
  if (adminClient !== undefined) return adminClient;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  adminClient = validUrl(url) && key
    ? createClient(url!, key, {
        auth: { autoRefreshToken: false, persistSession: false },
      })
    : null;

  return adminClient;
}
