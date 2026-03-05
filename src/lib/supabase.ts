import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Placeholders for build/CI when env vars are unset; API will return 503 on insert.
// Not real credentials – Supabase calls will fail; avoids build errors when env is empty.
const PLACEHOLDER_URL = "https://placeholder.supabase.co";
const PLACEHOLDER_KEY = "placeholder-anon-key-not-a-secret";

const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || PLACEHOLDER_URL;
const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() || PLACEHOLDER_KEY;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

/**
 * Public (anon) Supabase client – safe to use in both client and server code.
 * Uses placeholders when env vars are unset (build/CI); inserts will fail with 503.
 */
export const supabase: SupabaseClient = createClient(
  supabaseUrl,
  supabaseAnonKey
);

/**
 * Server-only Supabase client with the service-role key.
 * Uses anon client when SUPABASE_SERVICE_ROLE_KEY is not set.
 *
 * **Never import this in client components / bundles.**
 */
export function getServiceSupabase(): SupabaseClient {
  if (!serviceRoleKey) {
    return supabase;
  }

  return createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
