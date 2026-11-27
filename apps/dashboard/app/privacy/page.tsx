import Link from "next/link";
import type { Metadata } from "next";
import brand from "@content-hub/design-tokens/brand.json";

export const metadata: Metadata = { title: `Privacy note | ${brand.wordmark}` };

// The privacy note: what the app keeps about people, what leaves it, and why.
// Public, linked from the landing page, the sign-in page and the account form.
export default function PrivacyPage() {
  return (
    <div className="flex min-h-screen flex-col bg-surface-light text-charcoal">
      <header className="border-b border-charcoal/15 bg-surface-white">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-6 py-4">
          <Link href="/" className="text-lg font-bold tracking-heading text-charcoal">{brand.wordmark}</Link>
          <Link href="/login" className="text-sm font-bold uppercase tracking-wide text-primary hover:underline">Sign in</Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl flex-1 space-y-8 px-6 py-12 leading-relaxed">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-primary">Privacy note</p>
          <h1 className="mt-2 text-3xl font-bold tracking-heading">What we keep, and why</h1>
          <p className="mt-3 text-charcoal/75">Plain words, short. Last updated November 27, 2026.</p>
        </div>

        <section className="space-y-3">
          <h2 className="text-xl font-bold tracking-heading">What we keep about you</h2>
          <ul className="list-disc space-y-2 pl-6 text-charcoal/85">
            <li>Your email address and a password, to sign you in. The password is stored by our sign-in provider in a form no one can read back, including us.</li>
            <li>The date you agreed to this note when you created your account.</li>
            <li>The decisions you make (approve, reject, publish), with the date, so the team can see who approved what.</li>
          </ul>
          <p className="text-charcoal/85">That is all. We do not ask for your name, phone number, location or anything else, because the app does not need it.</p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold tracking-heading">Who can see it</h2>
          <p className="text-charcoal/85">
            Each person sees only their own decisions on the My decisions page. The database enforces this with row-level security, not just the screens. The public news site never shows drafts, decisions or anything about accounts: only published articles.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold tracking-heading">What is sent to outside services</h2>
          <p className="text-charcoal/85">To do its work, the app sends some text to outside services. None of it is about you.</p>
          <ul className="list-disc space-y-2 pl-6 text-charcoal/85">
            <li>News search (Brave, with public news feeds as a backup): the topic words being searched.</li>
            <li>AI writing and scoring (OpenRouter): the public news story and the topic words.</li>
            <li>Spelling check (LanguageTool): the draft&apos;s text, when you press the check button.</li>
            <li>Photos (Unsplash) and public data (Statistics Canada, open.canada.ca): topic words only.</li>
          </ul>
          <p className="text-charcoal/85">Your email address, password and decisions are never sent to any of these services.</p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold tracking-heading">Cookies</h2>
          <p className="text-charcoal/85">One cookie keeps you signed in. There are no advertising or tracking cookies.</p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold tracking-heading">Your choices</h2>
          <p className="text-charcoal/85">
            You can stop using the app at any time. To have your account and decisions deleted, ask the person who runs the app for your firm and they will remove them.
          </p>
        </section>

        <p>
          <Link href="/" className="font-bold text-primary hover:underline">← Back</Link>
        </p>
      </main>
    </div>
  );
}
