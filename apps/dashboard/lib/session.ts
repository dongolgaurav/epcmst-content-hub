// Server-side session check. Pages and API routes call this so they never
// depend on the proxy alone. Anyone with an account can use the dashboard.
import { redirect } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { createSupabaseServerClient } from "./supabase/server";

// For pages: redirects to the login page when nobody is signed in.
export async function requireUser(): Promise<User> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

// For API routes: returns null when nobody is signed in, so the route can answer 401.
export async function getCurrentUser(): Promise<User | null> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}
