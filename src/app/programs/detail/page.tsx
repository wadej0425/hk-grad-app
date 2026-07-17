import Link from "next/link";
import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import { ExternalLink, ArrowLeft, Calendar, DollarSign, GraduationCap, Globe } from "lucide-react";
import { formatHKD, formatDate, daysUntil } from "@/lib/utils";
import { parseJSON } from "@/lib/types";

export default async function ProgramDetailPage({ searchParams }: { searchParams: { id?: string } }) {
  const id = searchParams.id;
  if (!id) notFound();

  const program = await prisma.program.findUnique({
    where: { id },
    include: { school: true },
  });

  if (!program) notFound();

  const tags = parseJSON<string[]>(program.tags, []);
  const days = daysUntil(program.deadlineMain);

  return (
    <div className="p-8">
      <Link href="/programs" className="mb-4 inline-flex items-center gap-1 text-sm text-[var(--muted)] hover:text-[var(--foreground)]">
        <ArrowLeft className="h-4 w-4" /> 返回项目库
      </Link>
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-1">
          <h1 className="text-2xl font-bold">{program.titleZh || program.titleEn}</h1>
          <span className="rounded bg-[var(--background)] px-2 py-0.5 text-xs text-[var(--muted)]">{program.degreeType}</span>
        </div>
        <p className="text-sm text-[var(--muted)]">{program.titleEn}</p>
        <div className="mt-2 flex items-center gap-2 text-sm">
          <Link href={`/schools/detail?id=${program.school.id}`} className="text-[var(--primary)] hover:underline">{program.school.nameZh}</Link>
          <span className="text-[var(--muted)]">·</span>
          <span className="text-[var(--muted)]">{program.category}</span>
        </div>
        {tags.length > 0 && <div className="mt-3 flex flex-wrap gap-1.5">{tags.map((t) => <span key={t} className="rounded bg-[var(--primary)]/10 px-2 py-0.5 text-xs text-[var(--primary)]">{t}</span>)}</div>}
      </div>
      <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <InfoCard icon={GraduationCap} label="学制" value={program.duration || "—"} />
        <InfoCard icon={DollarSign} label="学费" value={formatHKD(program.tuitionFeeHkd)} />
        <InfoCard icon={Globe} label="语言要求" value={program.ieltsMin ? `IELTS ${program.ieltsMin}` : "—"} sub={program.toeflMin ? `TOEFL ${program.toeflMin}` : undefined} />
        <InfoCard icon={Calendar} label="截止日期" value={formatDate(program.deadlineMain)} sub={days !== null && days >= 0 ? `还有 ${days} 天` : undefined} highlight={days !== null && days <= 30 && days >= 0} />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5">
          <h2 className="mb-3 font-semibold">入学要求</h2>
          <div className="space-y-2 text-sm">
            <Row label="GPA要求" value={program.gpaRequirement || "B average"} />
            <Row label="IELTS" value={program.ieltsMin ? `总分 ${program.ieltsMin}（小分 ${program.ieltsSubMin || "—"}）` : "—"} />
            <Row label="TOEFL" value={program.toeflMin ? `${program.toeflMin}` : "—"} />
            <Row label="GMAT" value={program.gmatRequired ? "需要" : "不要求"} />
            <Row label="GRE" value={program.greRequired ? "需要" : "不要求"} />
            <Row label="工作经验" value={program.workExpRequired ? `${program.workExpYears || ""} 年` : "不要求"} />
          </div>
          {program.requirements && <div className="mt-4 rounded-lg bg-[var(--background)] p-3"><p className="text-xs text-[var(--muted)] mb-1">详细要求</p><p className="text-sm">{program.requirements}</p></div>}
        </div>
        <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5">
          <h2 className="mb-3 font-semibold">申请信息</h2>
          <div className="space-y-2 text-sm">
            <Row label="入学时间" value={program.intakeTerm || "—"} />
            <Row label="主轮截止" value={formatDate(program.deadlineMain)} />
            {program.deadlineRound2 && <Row label="第二轮截止" value={formatDate(program.deadlineRound2)} />}
          </div>
          <div className="mt-4 flex flex-col gap-2">
            {program.applicationUrl && <a href={program.applicationUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--primary)] px-4 py-2.5 text-sm text-white hover:bg-[var(--primary-hover)]">前往申请系统 <ExternalLink className="h-3.5 w-3.5" /></a>}
            {program.programUrl && <a href={program.programUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2 rounded-lg border border-[var(--border)] px-4 py-2.5 text-sm hover:bg-[var(--card-hover)]">查看项目官网 <ExternalLink className="h-3.5 w-3.5" /></a>}
          </div>
          <p className="mt-3 text-xs text-[var(--warning)]">⚠ 截止日期信息请以官网为准</p>
        </div>
      </div>
    </div>
  );
}

function InfoCard({ icon: Icon, label, value, sub, highlight }: { icon: any; label: string; value: string; sub?: string; highlight?: boolean }) {
  return (
    <div className={`rounded-lg border bg-[var(--card)] p-4 ${highlight ? "border-[var(--warning)]" : "border-[var(--border)]"}`}>
      <div className="flex items-center gap-1.5 text-[var(--muted)] mb-1"><Icon className="h-3.5 w-3.5" /><span className="text-xs">{label}</span></div>
      <div className="font-medium">{value}</div>
      {sub && <div className={`text-xs ${highlight ? "text-[var(--warning)]" : "text-[var(--muted)]"}`}>{sub}</div>}
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return <div className="flex justify-between gap-4"><span className="text-[var(--muted)]">{label}</span><span className="text-right">{value}</span></div>;
}
