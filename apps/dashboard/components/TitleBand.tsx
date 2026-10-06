// Short charcoal title band for the dashboard. One accent word is set in blue.
type Props = { eyebrow: string; title: string; accent?: string };

export function TitleBand({ eyebrow, title, accent }: Props) {
  const parts = accent ? title.split(accent) : [title];
  return (
    <section className="bg-charcoal text-surface-white">
      <div className="mx-auto max-w-6xl px-6 py-10">
        <span className="inline-block rounded-button bg-primary px-3 py-1 text-xs font-bold uppercase tracking-widest">
          {eyebrow}
        </span>
        <h1 className="mt-4 text-3xl font-bold leading-[var(--leading-heading)] tracking-heading md:text-4xl">
          {accent ? (
            <>
              {parts[0]}
              <span className="text-primary">{accent}</span>
              {parts.slice(1).join(accent)}
            </>
          ) : (
            title
          )}
        </h1>
      </div>
    </section>
  );
}
