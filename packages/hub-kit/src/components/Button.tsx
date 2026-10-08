// 1px ink border, transparent by default. Primary is filled accent, good is
// filled good (approve). Text on a fill uses "surface", which is the lightest
// role in light mode and the darkest in dark mode, so it always contrasts.
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";

type Variant = "default" | "primary" | "good";
type Size = "md" | "sm";

const base = "inline-flex items-center gap-2 border border-ink font-body font-medium disabled:cursor-not-allowed disabled:opacity-40";
const sizes: Record<Size, string> = {
  md: "px-[14px] py-[7px] text-sm",
  sm: "px-[10px] py-[4px] text-xs",
};
const variants: Record<Variant, string> = {
  default: "bg-transparent text-ink hover:bg-bg",
  primary: "border-accent bg-accent text-surface hover:brightness-105",
  good: "border-good bg-good text-surface hover:brightness-105",
};

type BaseProps = { variant?: Variant; size?: Size; children: ReactNode; className?: string };
type AsButton = BaseProps & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className"> & { href?: undefined };
type AsLink = BaseProps & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "className"> & { href: string };

export type ButtonProps = AsButton | AsLink;

export function Button({ variant = "default", size = "md", className = "", children, href, ...rest }: ButtonProps) {
  const classes = `${base} ${sizes[size]} ${variants[variant]} ${className}`;
  if (href !== undefined) {
    return (
      <a href={href} className={classes} {...(rest as AnchorHTMLAttributes<HTMLAnchorElement>)}>
        {children}
      </a>
    );
  }
  return (
    <button type="button" className={classes} {...(rest as ButtonHTMLAttributes<HTMLButtonElement>)}>
      {children}
    </button>
  );
}
