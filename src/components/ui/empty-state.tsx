import Link from "next/link";
import { ArrowRight, type LucideIcon } from "lucide-react";

interface EmptyStateProps {
  icon?: LucideIcon;
  message: string;
  cta: string;
  href: string;
  iconClassName?: string;
}

export function EmptyState({ icon: Icon, message, cta, href, iconClassName }: EmptyStateProps) {
  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] py-16 text-center">
      {Icon && (
        <Icon
          className={`mx-auto mb-3 h-10 w-10 ${iconClassName || "text-[var(--muted)]"}`}
        />
      )}
      <p className="text-sm text-[var(--muted)] mb-3">{message}</p>
      {cta && (
        <Link
          href={href}
          className="inline-flex items-center gap-2 rounded-lg bg-[var(--primary)] px-4 py-2 text-sm text-white hover:bg-[var(--primary-hover)] transition-colors"
        >
          {cta} <ArrowRight className="h-3 w-3" />
        </Link>
      )}
    </div>
  );
}
