import type { ReactNode } from "react";
import { AppHeader } from "../../components/AppHeader";
import { requireUser } from "../../lib/session";

// Every page in this group needs a signed-in person. The proxy is the first
// check; this is the second, so a page never renders without one.
export default async function AppLayout({ children }: { children: ReactNode }) {
  const user = await requireUser();
  // The public news site, shown as a link in the header when its address is set.
  const hubUrl = (process.env.HUB_PUBLIC_URL ?? "").replace(/\/+$/, "");
  const newsUrl = hubUrl ? `${hubUrl}/resources/news` : null;
  return (
    <div className="flex min-h-screen flex-col">
      <AppHeader email={user.email ?? ""} newsUrl={newsUrl} />
      <div className="flex-1">{children}</div>
    </div>
  );
}
