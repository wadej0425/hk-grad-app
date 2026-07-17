import Link from "next/link";
import prisma from "@/lib/prisma";
import { FileText, ArrowRight } from "lucide-react";
import { formatDate } from "@/lib/utils";

export default async function EssaysPage() {
  const applications = await prisma.application.findMany({
    include: {
      program: { include: { school: true } },
      essays: { orderBy: { createdAt: "desc" } },
    },
    orderBy: { createdAt: "desc" },
  });

  const withEssays = applications.filter((a) => a.essays.length > 0);
  const withoutEssays = applications.filter((a) => a.essays.length === 0);

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-1">文书工作台</h1>
      <p className="text-sm text-[var(--muted)] mb-8">AI 生成 PS/SOP，支持流式输出与二次编辑</p>

      {applications.length === 0 ? (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] py-16 text-center">
          <FileText className="mx-auto mb-3 h-10 w-10 text-[var(--muted)]" />
          <p className="text-sm text-[var(--muted)] mb-3">暂无申请记录</p>
          <Link href="/match" className="inline-flex items-center gap-2 rounded-lg bg-[var(--primary)] px-4 py-2 text-sm text-white hover:bg-[var(--primary-hover)]">
            去匹配学校 <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      ) : (
        <div className="space-y-8">
          {/* 已有文书的申请 */}
          {withEssays.length > 0 && (
            <div>
              <h2 className="mb-3 text-sm font-medium text-[var(--muted)]">已有文书</h2>
              <div className="grid gap-3">
                {withEssays.map((app) => (
                  <Link
                    key={app.id}
                    href={`/essays/detail?id=${app.id}`}
                    className="group rounded-lg border border-[var(--border)] bg-[var(--card)] p-4 transition-colors hover:border-[var(--primary)]"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-medium">{app.program.titleZh || app.program.titleEn}</div>
                        <div className="text-xs text-[var(--muted)]">{app.program.school.nameZh}</div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="rounded bg-[var(--success)]/15 px-2 py-0.5 text-xs text-[var(--success)]">
                          {app.essays.length} 篇
                        </span>
                        <ArrowRight className="h-4 w-4 text-[var(--muted)] group-hover:text-[var(--primary)]" />
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* 待生成文书的申请 */}
          {withoutEssays.length > 0 && (
            <div>
              <h2 className="mb-3 text-sm font-medium text-[var(--muted)]">待生成文书</h2>
              <div className="grid gap-3">
                {withoutEssays.map((app) => (
                  <Link
                    key={app.id}
                    href={`/essays/detail?id=${app.id}`}
                    className="group rounded-lg border border-dashed border-[var(--border)] bg-[var(--card)] p-4 transition-colors hover:border-[var(--primary)]"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-medium">{app.program.titleZh || app.program.titleEn}</div>
                        <div className="text-xs text-[var(--muted)]">{app.program.school.nameZh} · {app.tier}</div>
                      </div>
                      <span className="text-xs text-[var(--primary)] group-hover:underline">开始撰写</span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
