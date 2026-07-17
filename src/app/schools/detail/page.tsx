import Link from "next/link";
import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import { ExternalLink, ArrowLeft } from "lucide-react";
import { formatHKD, formatDate, daysUntil } from "@/lib/utils";
import { parseJSON } from "@/lib/types";

export default async function SchoolDetailPage({ searchParams }: { searchParams: { id?: string } }) {
  const id = searchParams.id;
  if (!id) notFound();

  const school = await prisma.school.findUnique({
    where: { id },
    include: {
      programs: { where: { isActive: true }, orderBy: { category: "asc" } },
    },
  });

  if (!school) notFound();

  const byCategory = school.programs.reduce((acc, p) => {
    (acc[p.category] = acc[p.category] || []).push(p);
    return acc;
  }, {} as Record<string, typeof school.programs>);

  return (
    <div className="p-8">
      <Link href="/schools" className="mb-4 inline-flex items-center gap-1 text-sm text-[var(--muted)] hover:text-[var(--foreground)]">
        <ArrowLeft className="h-4 w-4" /> 返回学校列表
      </Link>
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <h1 className="text-3xl font-bold">{school.nameZh}</h1>
          <span className="rounded bg-[var(--primary)]/15 px-2 py-0.5 text-xs text-[var(--primary)]">{school.shortName}</span>
          {school.ranking && <span className="text-sm text-[var(--muted)]">QS #{school.ranking}</span>}
        </div>
        <p className="text-sm text-[var(--muted)] mb-3">{school.nameEn}</p>
        <p className="text-sm text-[var(--muted)] max-w-2xl">{school.description}</p>
        <div className="mt-3 flex gap-3">
          {school.officialUrl && <a href={school.officialUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs text-[var(--primary)] hover:underline">官网 <ExternalLink className="h-3 w-3" /></a>}
          {school.admissionUrl && <a href={school.admissionUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs text-[var(--primary)] hover:underline">研究生招生 <ExternalLink className="h-3 w-3" /></a>}
        </div>
      </div>
      <h2 className="text-lg font-semibold mb-4">研究生项目（{school.programs.length} 个）</h2>
      {Object.entries(byCategory).map(([category, programs]) => (
        <div key={category} className="mb-6">
          <h3 className="text-sm font-medium text-[var(--muted)] mb-3">{category}</h3>
          <div className="grid gap-3">
            {programs.map((p) => {
              const tags = parseJSON<string[]>(p.tags, []);
              const days = daysUntil(p.deadlineMain);
              return (
                <Link key={p.id} href={`/programs/detail?id=${p.id}`} className="group rounded-lg border border-[var(--border)] bg-[var(--card)] p-4 transition-colors hover:border-[var(--primary)]">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{p.titleZh || p.titleEn}</span>
                        <span className="rounded bg-[var(--background)] px-1.5 py-0.5 text-[10px] text-[var(--muted)]">{p.degreeType}</span>
                      </div>
                      <p className="text-xs text-[var(--muted)] mt-0.5">{p.titleEn}</p>
                      <div className="mt-2 flex flex-wrap gap-3 text-xs text-[var(--muted)]">
                        <span>学制 {p.duration}</span>
                        <span>学费 {formatHKD(p.tuitionFeeHkd)}</span>
                        {p.ieltsMin && <span>IELTS ≥{p.ieltsMin}</span>}
                        {days !== null && days >= 0 && <span className={days <= 30 ? "text-[var(--warning)]" : ""}>截止 {formatDate(p.deadlineMain)}</span>}
                      </div>
                    </div>
                    {tags.length > 0 && <div className="flex shrink-0 flex-wrap gap-1">{tags.map((t) => <span key={t} className="rounded bg-[var(--primary)]/10 px-1.5 py-0.5 text-[10px] text-[var(--primary)]">{t}</span>)}</div>}
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
