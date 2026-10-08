// A 1px-ink bordered group of tabs. The active tab is filled ink.
// Each tab is a plain link: the two "tabs" usually point at two different apps.
export type Tab = { label: string; href: string; active?: boolean };

export function Tabs({ tabs }: { tabs: Tab[] }) {
  return (
    <div role="tablist" className="inline-flex border border-ink">
      {tabs.map((tab) => (
        <a
          key={tab.href + tab.label}
          href={tab.href}
          role="tab"
          aria-selected={!!tab.active}
          className={`px-4 py-2 text-sm font-medium ${tab.active ? "bg-ink text-bg" : "text-ink hover:bg-bg"}`}
        >
          {tab.label}
        </a>
      ))}
    </div>
  );
}
