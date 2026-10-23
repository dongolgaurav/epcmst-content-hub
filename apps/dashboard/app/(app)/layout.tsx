import type { ReactNode } from "react";
import { AppHeader } from "../../components/AppHeader";
import { requireUser } from "../../lib/session";

// Every page in this group needs a signed-in person. The proxy is the first
// check; this is the second, so a page never renders without one.
export default async function AppLayout({ children }: { children: ReactNode }) {
  const user = await requireUser();
  return (
    <div className="flex min-h-screen flex-col">
      <AppHeader email={user.email ?? ""} />
      <div className="flex-1">{children}</div>
    </div>
  );
}
