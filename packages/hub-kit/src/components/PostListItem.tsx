// One row in the public hub's article list.
export function PostListItem({
  date,
  topics,
  title,
  href,
  excerpt,
  linkLabel = "Read article",
}: {
  date: string;
  topics?: string[];
  title: string;
  href: string;
  excerpt: string;
  linkLabel?: string;
}) {
  return (
    <article className="flex flex-col gap-2 border-b border-line px-6 py-5 last:border-b-0">
      <p className="font-mono text-[11px] uppercase tracking-[0.04em] text-muted">
        {date}
        {topics && topics.length > 0 ? ` · ${topics.join(", ")}` : ""}
      </p>
      <h3 className="font-display text-[26px] font-semibold leading-tight">
        <a href={href} className="hover:underline">
          {title}
        </a>
      </h3>
      <p className="line-clamp-2 max-w-[68ch] text-sm text-muted">{excerpt}</p>
      <a href={href} className="self-start text-accent underline underline-offset-[3px]">
        {linkLabel}
      </a>
    </article>
  );
}
