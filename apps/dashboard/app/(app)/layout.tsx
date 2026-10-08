import type { ReactNode } from "react";
import { Header } from "@content-hub/hub-kit/components/Header";
import brand from "@content-hub/design-tokens/brand.json";
import { requireAllowedUser } from "../../lib/session";

// Every screen in this group needs a signed-in, allowed user, and shares the header.
// Sign out is a plain form POST, so the header needs no client-side code at all.
export default async function AppLayout({ children }: { children: ReactNode }) {
  const user = await requireAllowedUser();
  const hubUrl = process.env.NEXT_PUBLIC_HUB_URL;

  return (
    <div className="mx-auto flex min-h-screen max-w-6xl flex-col gap-5 px-4 pt-5 pb-12">
      <Header
        wordmark={`${brand.wordmark} Content Hub`}
        tabs={[
          { label: "Desk", href: "/inbox", active: true },
          ...(hubUrl ? [{ label: "Public hub", href: hubUrl }] : []),
        ]}
        rightSlot={
          <div className="flex items-center gap-3 text-sm">
            <span className="text-muted">{user.email}</span>
            <form action="/auth/signout" method="post">
              <button type="submit" className="border border-ink px-3 py-1.5 text-xs font-medium hover:bg-bg">
                Sign out
              </button>
            </form>
          </div>
        }
      />
      <div className="flex-1">{children}</div>
    </div>
  );
}
