import Link from "next/link";
import prisma from "@/lib/prisma";
import { ExternalLink, ArrowRight } from "lucide-react";

export default async function SchoolsPage() {
  const schools = await prisma.school.findMany({
    include: { _count: { select: { programs: { where: { isActive: true } } } } },
    orderBy: { ranking: "asc" },
  });

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-1">香港八大院校</h1>
      <p className="text-sm text-[var(--muted)] mb-8">点击查看各校研究生项目详情</p>

      <div className="grid gap-4 md:grid-cols-2">
        {schools.map((school) => (
          <Link
            key={school.id}
            href={`/schools/detail?id=${school.id}`}
            className="group rounded-xl border border-[var(--border)] bg-[var(--card)] p-6 transition-colors hover:border-[var(--primary)]"
          >
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-lg font-bold">{school.nameZh}</span>
                  <span className="text-xs text-[var(--muted)]">{school.shortName}</span>
                </div>
                <p className="text-xs text-[var(--muted)] mb-3">{school.nameEn}</p>
                <p className="text-sm text-[var(--muted)] line-clamp-2">{school.description}</p>
              </div>
              {school.ranking && (
                <div className="shrink-0 rounded-lg bg-[var(--background)] px-3 py-1.5 text-center">
                  <div className="text-[10px] text-[var(--muted)]">QS</div>
                  <div className="text-lg font-bold text-[var(--primary)]">{school.ranking}</div>
                </div>
              )}
            </div>
            <div className="mt-4 flex items-center justify-between">
              <span className="text-xs text-[var(--muted)]">
                {school._count.programs} 个项目
              </span>
              <span className="flex items-center gap-1 text-xs text-[var(--primary)] opacity-0 transition-opacity group-hover:opacity-100">
                查看详情 <ArrowRight className="h-3 w-3" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
