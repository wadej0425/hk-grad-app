import Link from "next/link";
import prisma from "@/lib/prisma";
import { runMatch } from "@/actions/match";
import { formatHKD, formatDate, daysUntil } from "@/lib/utils";
import { parseJSON, type MatchDetail } from "@/lib/types";
import { Target, ArrowRight, AlertCircle } from "lucide-react";
import { SubmitButton } from "@/components/ui/submit-button";
import { EmptyState } from "@/components/ui/empty-state";

export default async function MatchPage() {
  const profile = await prisma.studentProfile.findFirst();
  const applications = await prisma.application.findMany({
    include: { program: { include: { school: true } } },
    orderBy: { matchScore: "desc" },
  });

  const reach = applications.filter((a) => a.tier === "reach");
  const match = applications.filter((a) => a.tier === "match");
  const safety = applications.filter((a) => a.tier === "safety");

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-1">
        <h1 className="text-2xl font-bold">智能匹配</h1>
        {profile && (
          <form action={runMatch}>
            <SubmitButton variant="primary" pendingText="匹配中...">
              <ArrowRight className="h-4 w-4" />
              {applications.length > 0 ? "重新匹配" : "开始匹配"}
            </SubmitButton>
          </form>
        )}
      </div>
      <p className="text-sm text-[var(--muted)] mb-8">基于你的背景自动推荐 Reach/Match/Safety 三档项目</p>

      {!profile ? (
        <EmptyState
          icon={Target}
          message="请先填写学生档案，才能进行智能匹配"
          href="/profile"
          cta="去填写档案"
        />
      ) : applications.length === 0 ? (
        <EmptyState
          icon={Target}
          message="点击上方「开始匹配」生成个性化推荐"
          cta=""
          href="#"
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          <TierColumn title="Reach 冲一冲" color="var(--danger)" count={reach.length} apps={reach} />
          <TierColumn title="Match 稳一稳" color="var(--warning)" count={match.length} apps={match} />
          <TierColumn title="Safety 保一保" color="var(--success)" count={safety.length} apps={safety} />
        </div>
      )}
    </div>
  );
}

function TierColumn({ title, color, count, apps }: { title: string; color: string; count: number; apps: Record<string, unknown>[] }) {
  return (
    <div>
      <div className="mb-3 flex items-center gap-2">
        <span className="h-2 w-2 rounded-full" style={{ background: color }} />
        <h2 className="font-semibold">{title}</h2>
        <span className="text-xs text-[var(--muted)]">({count})</span>
      </div>
      <div className="space-y-2">
        {apps.map((a: any) => {
          const detail = parseJSON<MatchDetail>(String(a.matchDetail ?? ""), {} as MatchDetail);
          const days = daysUntil(a.deadline);
          return (
            <div
              key={a.id}
              className={`rounded-lg border p-3 transition-colors ${
                detail.hardFail && detail.hardFail.length > 0
                  ? "border-l-2 border-l-[var(--danger)] border-[var(--border)] bg-[var(--card)]"
                  : "border-[var(--border)] bg-[var(--card)]"
              }`}
            >
              <Link href={`/programs/detail?id=${a.programId}`} className="block">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium">
                      {a.program.titleZh || a.program.titleEn}
                    </div>
                    <div className="text-xs text-[var(--muted)]">
                      {a.program.school.shortName} · {a.program.category}
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    <div className="text-lg font-bold" style={{ color }}>{a.matchScore}</div>
                    <div className="text-[10px] text-[var(--muted)]">匹配分</div>
                  </div>
                </div>
              </Link>

              {detail.academic != null && (
                <div className="mt-2 grid grid-cols-5 gap-1">
                  <ScoreBar label="学术" score={detail.academic} />
                  <ScoreBar label="语言" score={detail.language} />
                  <ScoreBar label="标化" score={detail.standardized} />
                  <ScoreBar label="专业" score={detail.majorRelevance} />
                  <ScoreBar label="经历" score={detail.experience} />
                </div>
              )}

              {detail.hardFail && detail.hardFail.length > 0 && (
                <div className="mt-2 flex items-start gap-1.5 rounded-md bg-[var(--danger)]/8 px-2 py-1.5 text-xs text-[var(--danger)]">
                  <AlertCircle className="mt-0.5 h-3 w-3 shrink-0" />
                  <span>{detail.hardFail.join("；")}</span>
                </div>
              )}

              <div className="mt-2 flex items-center justify-between text-xs text-[var(--muted)]">
                <span>学费 {formatHKD(a.program.tuitionFeeHkd)}</span>
                {days !== null && days >= 0 ? (
                  <span className={days <= 30 ? "text-[var(--warning)]" : ""}>
                    截止 {formatDate(a.deadline)}
                  </span>
                ) : null}
              </div>

              <div className="mt-2 flex gap-2">
                <Link
                  href={`/essays/detail?id=${a.id}`}
                  className="flex-1 rounded bg-[var(--primary)]/10 px-2 py-1 text-center text-xs text-[var(--primary)] hover:bg-[var(--primary)]/20 transition-colors"
                >
                  写文书
                </Link>
                <a
                  href={a.program.applicationUrl || "#"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 rounded border border-[var(--border)] px-2 py-1 text-center text-xs text-[var(--foreground)] hover:bg-[var(--card-hover)] transition-colors"
                >
                  申请链接
                </a>
              </div>
            </div>
          );
        })}
        {count === 0 && (
          <p className="py-4 text-center text-xs text-[var(--muted)]">暂无推荐</p>
        )}
      </div>
    </div>
  );
}

function ScoreBar({ label, score }: { label: string; score: number }) {
  return (
    <div className="text-center">
      <div className="text-[9px] text-[var(--muted)]">{label}</div>
      <div className="h-1 rounded-full bg-[var(--border)]">
        <div
          className="h-1 rounded-full"
          style={{
            width: `${score}%`,
            background:
              score >= 75 ? "var(--success)" : score >= 50 ? "var(--warning)" : "var(--danger)",
          }}
        />
      </div>
    </div>
  );
}
