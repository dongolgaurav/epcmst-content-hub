"use client";

// Sticky white header with the wordmark, the main screens, and a link to the
// public news site (opens in a new tab).
import Link from "next/link";
import { usePathname } from "next/navigation";
import brand from "@content-hub/design-tokens/brand.json";
import { signOut } from "../app/login/actions";

const nav = [
  { href: "/", label: "Home" },
  { href: "/research", label: "Research" },
  { href: "/inbox", label: "Inbox" },
  { href: "/my-decisions", label: "My decisions" },
  { href: "/settings", label: "Settings" },
];

export function AppHeader({ email, newsUrl }: { email: string; newsUrl: string | null }) {
  const pathname = usePathname();
  return (
    <header className="sticky top-0 z-40 border-b border-charcoal/15 bg-surface-white shadow-sm">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-6 py-3">
        <Link href="/" className="text-lg font-bold tracking-heading text-charcoal">
          {brand.wordmark}
        </Link>
        <nav aria-label="Main" className="order-last w-full overflow-x-auto md:order-none md:w-auto">
          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-bold uppercase tracking-wide">
            {nav.map((item) => {
              const active = item.href === "/" ? pathname === "/" : pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`border-b-2 pb-1 ${active ? "border-primary text-primary" : "border-transparent text-charcoal hover:text-primary"}`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
            {newsUrl && (
              <li>
                <a
                  href={newsUrl}
                  target="_blank"
                  rel="noopener"
                  className="border-b-2 border-transparent pb-1 text-charcoal hover:text-primary"
                >
                  Public site ↗
                </a>
              </li>
            )}
          </ul>
        </nav>
        <form action={signOut} className="flex items-center gap-3 text-xs">
          <span className="hidden text-charcoal/60 md:inline" title="Signed in as">{email}</span>
          <button type="submit" className="font-bold uppercase tracking-wide text-charcoal hover:text-primary">
            Sign out
          </button>
        </form>
      </div>
    </header>
  );
}
