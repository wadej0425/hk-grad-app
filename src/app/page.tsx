import Link from "next/link";
import prisma from "@/lib/prisma";
import { School, BookOpen, Target, ClipboardList, FileText, ArrowRight, Clock } from "lucide-react";
import { formatHKD, formatDate, daysUntil } from "@/lib/utils";

export default async function DashboardPage() {
  const [schoolCount, programCount, profile, applications, essays] = await Promise.all([
    prisma.school.count(),
    prisma.program.count({ where: { isActive: true } }),
    prisma.studentProfile.findFirst(),
    prisma.application.findMany({
      include: { program: { include: { school: true } } },
      orderBy: { deadline: "asc" },
      take: 5,
    }),
    prisma.essay.count(),
  ]);

  const upcomingDeadlines = applications.filter((a) => {
    const days = daysUntil(a.deadline);
    return days !== null && days >= 0;
  });

  // 档案完成度计算
  let profileComplete = 0;
  if (profile) {
    const fields = [
      profile.name, profile.undergradSchool, profile.undergradTier,
      profile.undergradMajor, profile.undergradGpa != null,
      profile.ieltsOverall != null || profile.toeflTotal != null,
    ];
    profileComplete = Math.round((fields.filter(Boolean).length / fields.length) * 100);
  }

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-1">仪表盘</h1>
      <p className="text-sm text-[var(--muted)] mb-8">香港研究生 DIY 申请 · 总览</p>

      {/* 统计卡片 */}
      <div className="grid grid-cols-2 gap-4 mb-8 lg:grid-cols-4">
        <StatCard icon={School} label="合作院校" value={schoolCount} suffix="所" href="/schools" />
        <StatCard icon={BookOpen} label="可选项目" value={programCount} suffix="个" href="/programs" />
        <StatCard icon={Target} label="申请记录" value={applications.length} suffix="条" href="/applications" />
        <StatCard icon={FileText} label="已生成文书" value={essays} suffix="篇" href="/essays" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* 档案状态 */}
        <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold">学生档案</h2>
            <Link href="/profile" className="text-xs text-[var(--primary)] hover:underline flex items-center gap-1">
              {profile ? "编辑" : "去填写"} <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          {profile ? (
            <div>
              <div className="flex items-center gap-3 mb-3">
                <div className="h-2 flex-1 rounded-full bg-[var(--border)]">
                  <div
                    className="h-2 rounded-full bg-[var(--primary)] transition-all"
                    style={{ width: `${profileComplete}%` }}
                  />
                </div>
                <span className="text-sm font-medium">{profileComplete}%</span>
              </div>
              <dl className="space-y-1.5 text-sm">
                <div className="flex justify-between">
                  <dt className="text-[var(--muted)]">姓名</dt>
                  <dd>{profile.name}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[var(--muted)]">本科</dt>
                  <dd>{profile.undergradSchool}（{profile.undergradTier}）</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[var(--muted)]">专业</dt>
                  <dd>{profile.undergradMajor}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[var(--muted)]">GPA</dt>
                  <dd>{profile.undergradGpa ?? "未填"}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[var(--muted)]">IELTS</dt>
                  <dd>{profile.ieltsOverall ?? "未填"}</dd>
                </div>
              </dl>
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-sm text-[var(--muted)] mb-3">尚未填写学生档案</p>
              <Link href="/profile" className="inline-flex items-center gap-2 rounded-lg bg-[var(--primary)] px-4 py-2 text-sm text-white hover:bg-[var(--primary-hover)]">
                立即填写
              </Link>
            </div>
          )}
        </div>

        {/* 截止日提醒 */}
        <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold">截止日提醒</h2>
            <Link href="/applications" className="text-xs text-[var(--primary)] hover:underline flex items-center gap-1">
              全部 <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          {upcomingDeadlines.length > 0 ? (
            <ul className="space-y-3">
              {upcomingDeadlines.map((a) => {
                const days = daysUntil(a.deadline);
                const urgent = days !== null && days <= 14;
                return (
                  <li key={a.id} className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="truncate text-sm font-medium">{a.program.titleEn}</div>
                      <div className="text-xs text-[var(--muted)]">{a.program.school.nameZh}</div>
                    </div>
                    <div className={`flex items-center gap-1.5 text-xs ${urgent ? "text-[var(--danger)]" : "text-[var(--muted)]"}`}>
                      <Clock className="h-3 w-3" />
                      {days !== null ? `${days} 天` : "待定"}
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="text-center py-8">
              <p className="text-sm text-[var(--muted)] mb-3">暂无申请记录</p>
              <Link href="/match" className="inline-flex items-center gap-2 rounded-lg bg-[var(--primary)] px-4 py-2 text-sm text-white hover:bg-[var(--primary-hover)]">
                去匹配学校
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* 快捷入口 */}
      <div className="mt-6">
        <h2 className="font-semibold mb-3">快捷入口</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <QuickLink href="/schools" title="浏览学校" desc="查看八大院校详情" />
          <QuickLink href="/programs" title="搜索项目" desc="按类别筛选硕士项目" />
          <QuickLink href="/match" title="智能匹配" desc="Reach/Match/Safety 选校" />
          <QuickLink href="/essays" title="生成文书" desc="AI 撰写 PS/SOP" />
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, suffix, href }: { icon: any; label: string; value: number; suffix: string; href: string }) {
  return (
    <Link href={href} className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 transition-colors hover:bg-[var(--card-hover)]">
      <div className="flex items-center gap-2 text-[var(--muted)] mb-2">
        <Icon className="h-4 w-4" />
        <span className="text-xs">{label}</span>
      </div>
      <div className="text-2xl font-bold">
        {value}<span className="text-sm font-normal text-[var(--muted)] ml-1">{suffix}</span>
      </div>
    </Link>
  );
}

function QuickLink({ href, title, desc }: { href: string; title: string; desc: string }) {
  return (
    <Link href={href} className="group rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 transition-colors hover:border-[var(--primary)]">
      <div className="flex items-center justify-between">
        <span className="font-medium text-sm">{title}</span>
        <ArrowRight className="h-4 w-4 text-[var(--muted)] group-hover:text-[var(--primary)] transition-colors" />
      </div>
      <p className="text-xs text-[var(--muted)] mt-1">{desc}</p>
    </Link>
  );
}
