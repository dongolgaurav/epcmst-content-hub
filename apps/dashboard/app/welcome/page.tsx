import Link from "next/link";
import type { Metadata } from "next";
import brand from "@content-hub/design-tokens/brand.json";

export const metadata: Metadata = {
  title: `${brand.wordmark}: industry news, drafted for you and approved by you`,
  description:
    "Each morning the app finds the day's industry news, drafts an article with a first perspective, and waits for a person to approve and publish it.",
};

// The landing page. Signed-out visitors to "/" see this (the proxy shows it in
// place of Home); signed-in people go straight to Home.
export default function WelcomePage() {
  const hubUrl = (process.env.HUB_PUBLIC_URL ?? "").replace(/\/+$/, "");

  const steps = [
    {
      n: "1",
      title: "It finds the news",
      text: "Every morning it searches the topics you follow for the past day's stories, and an AI scores each one for how useful it is to your readers.",
    },
    {
      n: "2",
      title: "It drafts the article",
      text: "The best few become drafts with a summary, a first “Our perspective” paragraph, a header photo, official figures and links to related public data.",
    },
    {
      n: "3",
      title: "You decide",
      text: "You read, edit and approve. Nothing goes live until a person presses Publish. Then it appears on your public news site straight away.",
    },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-surface-light text-charcoal">
      <header className="border-b border-charcoal/15 bg-surface-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-4">
          <p className="text-lg font-bold tracking-heading">{brand.wordmark}</p>
          <nav aria-label="Account" className="flex flex-wrap items-center gap-4 text-sm font-bold uppercase tracking-wide">
            {hubUrl && (
              <a href={`${hubUrl}/`} className="text-charcoal hover:text-primary">
                Public news site
              </a>
            )}
            <Link href="/login" className="rounded-button bg-primary px-4 py-2 text-surface-white hover:opacity-90">
              Sign in
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        <section className="bg-charcoal text-surface-white">
          <div className="mx-auto max-w-6xl px-6 py-20 md:py-24">
            <p className="inline-block rounded-button bg-primary px-3 py-1 text-xs font-bold uppercase tracking-widest">Content hub</p>
            <h1 className="mt-6 max-w-4xl text-4xl font-bold leading-tight tracking-heading md:text-6xl">
              Industry news, drafted for you. <span className="text-surface-white/70">Approved by you.</span>
            </h1>
            <p className="mt-6 max-w-2xl text-lg text-surface-white/80">
              For expert firms that want a steady stream of news articles with their own point of view, without a writer or an hour of searching every day.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/login" className="rounded-button bg-primary px-6 py-3.5 text-sm font-bold uppercase tracking-wide text-surface-white hover:opacity-90">
                Sign in
              </Link>
              <Link href="/login?create=1" className="rounded-button border-2 border-surface-white/70 px-6 py-3 text-sm font-bold uppercase tracking-wide text-surface-white hover:bg-surface-white hover:text-charcoal">
                Create an account
              </Link>
            </div>
          </div>
        </section>

        <section aria-labelledby="how-heading" className="mx-auto max-w-6xl px-6 py-16">
          <p className="text-xs font-bold uppercase tracking-widest text-primary">How it works</p>
          <h2 id="how-heading" className="mt-2 text-3xl font-bold tracking-heading">From the morning&apos;s news to a published article</h2>
          <ol className="mt-8 grid gap-6 md:grid-cols-3">
            {steps.map((s) => (
              <li key={s.n} className="rounded-card border border-charcoal/15 border-t-[3px] border-t-primary bg-surface-white p-6 shadow-sm">
                <p className="text-sm font-bold text-primary">Step {s.n}</p>
                <h3 className="mt-2 text-xl font-bold tracking-heading">{s.title}</h3>
                <p className="mt-3 leading-relaxed text-charcoal/75">{s.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="who-heading" className="mx-auto max-w-6xl px-6 pb-16">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-card border border-charcoal/15 bg-surface-white p-6 shadow-sm">
              <h2 id="who-heading" className="text-xl font-bold tracking-heading">Who it is for</h2>
              <p className="mt-3 leading-relaxed text-charcoal/75">
                The person at the firm who signs off what is published. They spend a few minutes a day reviewing drafts instead of searching for stories and writing from a blank page.
              </p>
            </div>
            <div className="rounded-card border border-charcoal/15 bg-surface-white p-6 shadow-sm">
              <h2 className="text-xl font-bold tracking-heading">What the AI does, and does not do</h2>
              <p className="mt-3 leading-relaxed text-charcoal/75">
                It scores stories and writes a first draft of the perspective. It never approves or publishes anything: the app only publishes an article that a person has approved.
              </p>
            </div>
          </div>
        </section>

        <section className="bg-primary text-surface-white">
          <div className="mx-auto flex max-w-6xl flex-col items-start gap-6 px-6 py-12 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-2xl font-bold tracking-heading">See what it publishes</h2>
              <p className="mt-2 text-surface-white/85">Every article on the public site was found by the app and approved by a person.</p>
            </div>
            {hubUrl ? (
              <a href={`${hubUrl}/`} className="rounded-button bg-surface-white px-6 py-3.5 text-sm font-bold uppercase tracking-wide text-primary hover:opacity-90">
                Open the public news site
              </a>
            ) : (
              <Link href="/login" className="rounded-button bg-surface-white px-6 py-3.5 text-sm font-bold uppercase tracking-wide text-primary hover:opacity-90">
                Sign in
              </Link>
            )}
          </div>
        </section>
      </main>

      <footer className="border-t border-charcoal/15 bg-surface-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-6 py-6 text-sm text-charcoal/70 md:flex-row md:justify-between">
          <p className="font-bold text-charcoal">{brand.wordmark}</p>
          <Link href="/privacy" className="hover:text-primary hover:underline">Privacy note</Link>
        </div>
      </footer>
    </div>
  );
}
