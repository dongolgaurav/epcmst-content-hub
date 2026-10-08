import type { ReactNode } from "react";
import { AppHeader } from "../../components/AppHeader";

// Sign-in was removed for now (Google OAuth setup is unresolved; see the
// project owner's notes). This dashboard is open to anyone with the URL
// until a real gate is added back.
export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <AppHeader />
      <div className="flex-1">{children}</div>
    </div>
  );
}
