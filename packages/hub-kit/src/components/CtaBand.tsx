// Full-width call-to-action band, placed at the end of an article.
import { Button } from "./Button";

export function CtaBand({
  heading,
  text,
  href,
  label,
}: {
  heading: string;
  text?: string;
  href: string;
  label: string;
}) {
  return (
    <section className="flex flex-col items-start gap-4 border border-line bg-accent-soft p-6 min-[640px]:flex-row min-[640px]:items-center min-[640px]:justify-between">
      <div>
        <h2 className="font-display text-2xl font-semibold leading-tight">{heading}</h2>
        {text && <p className="mt-1 max-w-[52ch] text-sm text-muted">{text}</p>}
      </div>
      <Button href={href} variant="primary">
        {label}
      </Button>
    </section>
  );
}
