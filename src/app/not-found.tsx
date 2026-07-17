import Link from "next/link";
import { FileQuestion, ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex h-full items-center justify-center p-8">
      <div className="text-center max-w-md">
        <FileQuestion className="mx-auto mb-4 h-12 w-12 text-[var(--muted)]" />
        <h2 className="text-xl font-bold text-[var(--foreground)] mb-2">
          页面不存在
        </h2>
        <p className="text-sm text-[var(--muted)] mb-6">
          你要找的页面可能已被移除或链接错误
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-lg bg-[var(--primary)] px-4 py-2 text-sm text-white hover:bg-[var(--primary-hover)] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          返回首页
        </Link>
      </div>
    </div>
  );
}
