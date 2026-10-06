import type { ReactNode } from "react";
import { requireAllowedUser } from "../../lib/session";
import { AppHeader } from "../../components/AppHeader";

// Every screen in this group needs a signed-in, allowed user, and shares the header.
export default async function AppLayout({ children }: { children: ReactNode }) {
  await requireAllowedUser();
  return (
    <div className="flex min-h-screen flex-col">
      <AppHeader />
      <div className="flex-1">{children}</div>
    </div>
  );
}
