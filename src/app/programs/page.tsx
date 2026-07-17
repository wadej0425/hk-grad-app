import Link from "next/link";
import prisma from "@/lib/prisma";
import type { Prisma } from "@/generated/prisma/client";
import { formatHKD, formatDate, daysUntil } from "@/lib/utils";
import { parseJSON } from "@/lib/types";
import { Search, X } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";

const CATEGORIES = ["全部", "商科", "计算机", "教育", "传媒", "人文", "社科", "法学"];

export default async function ProgramsPage({
  searchParams,
}: {
  searchParams: { category?: string; q?: string };
}) {
  const category =
    searchParams.category && searchParams.category !== "全部"
      ? searchParams.category
      : undefined;
  const q = searchParams.q;

  const where: Prisma.ProgramWhereInput = {
    isActive: true,
    ...(category && { category }),
    ...(q && {
      OR: [
        { titleEn: { contains: q } },
        { titleZh: { contains: q } },
      ],
    }),
  };

  const programs = await prisma.program.findMany({
    where,
    include: { school: true },
    orderBy: [{ school: { ranking: "asc" } }, { titleEn: "asc" }],
  });

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-1">项目库</h1>
      <p className="text-sm text-[var(--muted)] mb-6">共 {programs.length} 个项目</p>

      {/* 搜索框 */}
      <form className="mb-4">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
          <input
            type="text"
            name="q"
            defaultValue={q || ""}
            placeholder="搜索项目名称（支持中英文）..."
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--card)] pl-9 pr-8 py-2 text-sm outline-none focus:border-[var(--primary)] transition-colors"
          />
          {q && (
            <Link
              href={category ? `/programs?category=${category}` : "/programs"}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-[var(--muted)] hover:text-[var(--foreground)]"
            >
              <X className="h-4 w-4" />
            </Link>
          )}
        </div>
      </form>

      {/* 类别筛选 */}
      <div className="mb-6 flex flex-wrap gap-2">
        {CATEGORIES.map((c) => {
          const active = (!category && c === "全部") || category === c;
          const params = new URLSearchParams();
          if (c !== "全部") params.set("category", c);
          if (q) params.set("q", q);
          const href = params.toString() ? `/programs?${params}` : "/programs";
          return (
            <Link
              key={c}
              href={href}
              className={`rounded-lg px-3 py-1 text-xs transition-colors ${
                active
                  ? "bg-[var(--primary)] text-white"
                  : "bg-[var(--card)] text-[var(--muted)] hover:text-[var(--foreground)]"
              }`}
            >
              {c}
            </Link>
          );
        })}
      </div>

      {/* 项目列表 */}
      {programs.length > 0 ? (
        <div className="grid gap-3">
          {programs.map((p) => {
            const tags = parseJSON<string[]>(p.tags, []);
            const days = daysUntil(p.deadlineMain);
            return (
              <Link
                key={p.id}
                href={`/programs/detail?id=${p.id}`}
                className="group rounded-lg border border-[var(--border)] bg-[var(--card)] p-4 transition-colors hover:border-[var(--primary)]"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{p.titleZh || p.titleEn}</span>
                      <span className="rounded bg-[var(--background)] px-1.5 py-0.5 text-[10px] text-[var(--muted)]">
                        {p.degreeType}
                      </span>
                    </div>
                    <div className="mt-0.5 flex items-center gap-2 text-xs text-[var(--muted)]">
                      <span>{p.school.shortName}</span>
                      <span>·</span>
                      <span>{p.category}</span>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-3 text-xs text-[var(--muted)]">
                      <span>学制 {p.duration}</span>
                      <span>学费 {formatHKD(p.tuitionFeeHkd)}</span>
                      {p.ieltsMin && <span>IELTS ≥{p.ieltsMin}</span>}
                      {p.gmatRequired && (
                        <span className="text-[var(--warning)]">需GMAT</span>
                      )}
                      {days !== null && days >= 0 && (
                        <span className={days <= 30 ? "text-[var(--warning)]" : ""}>
                          截止 {formatDate(p.deadlineMain)}（{days}天）
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    {tags.slice(0, 2).map((t) => (
                      <span
                        key={t}
                        className="rounded bg-[var(--primary)]/10 px-1.5 py-0.5 text-[10px] text-[var(--primary)]"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      ) : (
        <EmptyState
          message={
            q && category
              ? `没有同时匹配「${q}」和「${category}」的项目`
              : q
              ? `未找到包含「${q}」的项目`
              : category
              ? `「${category}」分类暂无项目`
              : "暂无项目"
          }
          cta="清除筛选"
          href={category && q ? "/programs" : category ? "/programs" : q ? "/programs" : "#"}
        />
      )}
    </div>
  );
}
