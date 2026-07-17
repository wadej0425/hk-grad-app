"use client";

import { useFormStatus } from "react-dom";
import { updateApplicationStatus } from "@/actions/application";

interface StatusSelectorProps {
  id: string;
  currentStatus: string;
  statusLabels: Record<string, string>;
}

function StatusSelect({ id, currentStatus, statusLabels }: StatusSelectorProps) {
  const { pending } = useFormStatus();

  return (
    <form action={updateApplicationStatus} className="inline-flex items-center gap-1">
      <input type="hidden" name="id" value={id} />
      <select
        name="status"
        defaultValue={currentStatus}
        disabled={pending}
        className="h-7 rounded border border-[var(--border)] bg-[var(--card)] px-2 text-xs text-[var(--foreground)] outline-none focus:border-[var(--primary)] disabled:opacity-50"
      >
        {Object.entries(statusLabels).map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>
      {pending && <span className="text-[10px] text-[var(--muted)]">保存中...</span>}
    </form>
  );
}

export function StatusSelector(props: StatusSelectorProps) {
  return <StatusSelect {...props} />;
}
