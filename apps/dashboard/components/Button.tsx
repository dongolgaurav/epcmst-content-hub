// Uppercase bold buttons. Primary is solid blue. Secondary is a blue outline.
import type { ButtonHTMLAttributes } from "react";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" };

export function Button({ variant = "primary", className = "", ...rest }: Props) {
  const styles =
    variant === "primary"
      ? "bg-primary text-surface-white hover:opacity-90"
      : "border-2 border-primary text-primary hover:bg-primary hover:text-surface-white";
  return (
    <button
      type="button"
      {...rest}
      className={`rounded-button px-5 py-2.5 text-sm font-bold uppercase tracking-wide transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${styles} ${className}`}
    />
  );
}
