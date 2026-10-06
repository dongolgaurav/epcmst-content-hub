// Creates or updates the app's own user row for a signed-in Supabase user.
// Who is allowed in is decided by the dashboard (ALLOWED_EMAIL), not here.
import type { Db } from "../db/client";
import { appUser } from "../db/schema";

export async function ensureAppUser(
  db: Db,
  input: { authUserId: string; email: string },
) {
  const [row] = await db
    .insert(appUser)
    .values({ authUserId: input.authUserId, email: input.email })
    .onConflictDoUpdate({ target: appUser.authUserId, set: { email: input.email } })
    .returning();
  return row;
}
