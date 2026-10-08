// Brand name left, tabs and any extra content (sign-in state) right, with a
// 2px ink rule underneath. Shared by the dashboard and the public hub; the
// hub passes no tabs for a reader who is not signed in as the owner.
import type { ReactNode } from "react";
import { Tabs, type Tab } from "./Tabs";

export function Header({ wordmark, tabs, rightSlot }: { wordmark: string; tabs?: Tab[]; rightSlot?: ReactNode }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-3 border-b-[2px] border-ink pb-3">
      <h1 className="font-display text-[28px] font-semibold leading-none min-[500px]:text-[34px]">{wordmark}</h1>
      <div className="flex flex-wrap items-center gap-4">
        {tabs && tabs.length > 0 && <Tabs tabs={tabs} />}
        {rightSlot}
      </div>
    </header>
  );
}
