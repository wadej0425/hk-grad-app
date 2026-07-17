import Link from "next/link";
import prisma from "@/lib/prisma";
import { ClipboardList, ArrowRight, Clock } from "lucide-react";
import { formatHKD, formatDate, daysUntil } from "@/lib/utils";
import { APPLICATION_STATUS } from "@/lib/types";
import { StatusSelector } from "@/components/ui/status-selector";
import { EmptyState } from "@/components/ui/empty-state";

export default async function ApplicationsPage({
  searchParams,
}: {
  searchParams: { sort?: string };
}) {
  const sortByDeadline = searchParams.sort === "deadline";

  const applications = await prisma.application.findMany({
    include: { program: { include: { school: true } }, essays: true },
    orderBy: sortByDeadline ? { deadline: "asc" } : { updatedAt: "desc" },
  });

  const statusOrder = [
    "planning",
    "preparing",
    "submitted",
    "under_review",
    "interview",
    "offer",
    "waitlist",
    "rejected",
    "withdrawn",
  ];

  // 按状态分组
  const byStatus = applications.reduce(
    (acc, a) => {
      (acc[a.status] = acc[a.status] || []).push(a);
      return acc;
    },
    {} as Record<string, typeof applications>
  );

  // 截止日紧急排序：<=14天的置顶
  const sortedStatusGroups = statusOrder
    .map((status) => {
      const apps = byStatus[status] || [];
      if (sortByDeadline && apps.length > 0) {
        // 在截止日排序模式下，按剩余天数升序
        return [
          status,
          [...apps].sort((a, b) => {
            const da = daysUntil(a.deadline) ?? 999;
            const db = daysUntil(b.deadline) ?? 999;
            return da - db;
          }),
        ];
      }
      return [status, apps];
    }) as [string, typeof applications][];

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-1">
        <h1 className="text-2xl font-bold">申请追踪</h1>
        <div className="flex gap-2">
          <Link
            href="/applications"
            className={`rounded-lg px-3 py-1.5 text-xs transition-colors ${
              !sortByDeadline
                ? "bg-[var(--primary)] text-white"
                : "bg-[var(--card)] text-[var(--muted)] hover:text-[var(--foreground)]"
            }`}
          >
            按状态
          </Link>
          <Link
            href="/applications?sort=deadline"
            className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs transition-colors ${
              sortByDeadline
                ? "bg-[var(--primary)] text-white"
                : "bg-[var(--card)] text-[var(--muted)] hover:text-[var(--foreground)]"
            }`}
          >
            <Clock className="h-3 w-3" />
            按截止日
          </Link>
        </div>
      </div>
      <p className="text-sm text-[var(--muted)] mb-8">
        {sortByDeadline ? "按截止日紧急度" : "按状态"}查看 · 共 {applications.length} 条
      </p>

      {applications.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          message="暂无申请记录"
          href="/match"
          cta="去匹配学校"
        />
      ) : (
        <div className="space-y-6">
          {sortedStatusGroups.map(([status, apps]) => {
            if (!apps || apps.length === 0) return null;
            return (
              <div key={status}>
                <div className="mb-3 flex items-center gap-2">
                  <StatusDot status={status} />
                  <h2 className="font-semibold text-sm">
                    {APPLICATION_STATUS[status as keyof typeof APPLICATION_STATUS] || status}
                  </h2>
                  <span className="text-xs text-[var(--muted)]">({apps.length})</span>
                </div>
                <div className="grid gap-3">
                  {apps.map((a) => {
                    const days = daysUntil(a.deadline);
                    const urgent = days !== null && days >= 0 && days <= 14;
                    return (
                      <div
                        key={a.id}
                        className={`rounded-lg border bg-[var(--card)] p-4 ${
                          urgent
                            ? "border-l-2 border-l-[var(--danger)] border-y-[var(--border)] border-r-[var(--border)]"
                            : "border-[var(--border)]"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="min-w-0 flex-1">
                            <Link
                              href={`/programs/detail?id=${a.programId}`}
                              className="font-medium hover:text-[var(--primary)] transition-colors"
                            >
                              {a.program.titleZh || a.program.titleEn}
                            </Link>
                            <div className="text-xs text-[var(--muted)] mt-0.5">
                              {a.program.school.nameZh} · {a.tier} · 匹配分 {a.matchScore}
                            </div>
                            <div className="mt-2 flex flex-wrap gap-3 text-xs text-[var(--muted)]">
                              <span>学费 {formatHKD(a.program.tuitionFeeHkd)}</span>
                              {a.essays.length > 0 && (
                                <span>文书 {a.essays.length} 篇</span>
                              )}
                              {days !== null && days >= 0 && (
                                <span
                                  className={`flex items-center gap-1 ${
                                    urgent
                                      ? "text-[var(--danger)] font-medium"
                                      : days <= 30
                                      ? "text-[var(--warning)]"
                                      : ""
                                  }`}
                                >
                                  <Clock className="h-3 w-3" />
                                  {days} 天后截止
                                </span>
                              )}
                            </div>
                          </div>
                          <div className="flex shrink-0 flex-col items-end gap-2">
                            <StatusSelector
                              id={a.id}
                              currentStatus={a.status}
                              statusLabels={APPLICATION_STATUS}
                            />
                            <div className="flex gap-2">
                              <Link
                                href={`/essays/detail?id=${a.id}`}
                                className="rounded bg-[var(--primary)]/10 px-2 py-1 text-xs text-[var(--primary)] hover:bg-[var(--primary)]/20 transition-colors"
                              >
                                文书
                              </Link>
                              {a.program.applicationUrl && (
                                <a
                                  href={a.program.applicationUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="rounded border border-[var(--border)] px-2 py-1 text-xs text-[var(--foreground)] hover:bg-[var(--card-hover)] transition-colors"
                                >
                                  申请
                                </a>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function StatusDot({ status }: { status: string }) {
  const colors: Record<string, string> = {
    planning: "var(--muted)",
    preparing: "var(--warning)",
    submitted: "var(--primary)",
    under_review: "var(--primary)",
    interview: "var(--accent)",
    offer: "var(--success)",
    waitlist: "var(--warning)",
    rejected: "var(--danger)",
    withdrawn: "var(--muted)",
  };
  return (
    <span
      className="h-2 w-2 rounded-full"
      style={{ background: colors[status] || "var(--muted)" }}
    />
  );
}
