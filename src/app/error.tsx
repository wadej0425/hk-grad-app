"use client";

import { useEffect } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex h-full items-center justify-center p-8">
      <div className="text-center max-w-md">
        <AlertTriangle className="mx-auto mb-4 h-12 w-12 text-[var(--warning)]" />
        <h2 className="text-xl font-bold text-[var(--foreground)] mb-2">
          页面加载出错
        </h2>
        <p className="text-sm text-[var(--muted)] mb-6">
          {error.message || "请稍后重试"}
        </p>
        <button
          onClick={reset}
          className="inline-flex items-center gap-2 rounded-lg bg-[var(--primary)] px-4 py-2 text-sm text-white hover:bg-[var(--primary-hover)] transition-colors"
        >
          <RefreshCw className="h-4 w-4" />
          重新加载
        </button>
      </div>
    </div>
  );
}
