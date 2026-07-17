import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import { EssayEditor } from "@/components/essay-editor";
import Link from "next/link";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { formatHKD, formatDate } from "@/lib/utils";

export default async function EssayWorkbenchPage({
  searchParams,
}: {
  searchParams: { id?: string };
}) {
  const applicationId = searchParams.id;
  if (!applicationId) notFound();

  const application = await prisma.application.findUnique({
    where: { id: applicationId },
    include: {
      program: { include: { school: true } },
      profile: true,
      essays: { orderBy: { version: "desc" } },
    },
  });

  if (!application) notFound();

  // 构建 ProfileData 传给 EssayEditor
  const profileData = {
    name: application.profile.name,
    undergradSchool: application.profile.undergradSchool,
    undergradTier: application.profile.undergradTier,
    undergradCountry: application.profile.undergradCountry || "CN",
    undergradMajor: application.profile.undergradMajor,
    undergradGpa: application.profile.undergradGpa,
    undergradGpaScale: application.profile.undergradGpaScale || 4.0,
    undergradGpaPercent: application.profile.undergradGpaPercent,
    undergradRank: application.profile.undergradRank,
    ieltsOverall: application.profile.ieltsOverall,
    toeflTotal: application.profile.toeflTotal,
    greScore: application.profile.greScore,
    gmatScore: application.profile.gmatScore,
    internships: application.profile.internships,
    research: application.profile.research,
    projects: application.profile.projects,
    workExperience: application.profile.workExperience,
    awards: application.profile.awards,
    otherNotes: application.profile.otherNotes,
  };

  const programPreview = {
    titleZh: application.program.titleZh,
    titleEn: application.program.titleEn,
    school: { nameZh: application.program.school.nameZh },
    category: application.program.category,
    degreeType: application.program.degreeType,
  };

  return (
    <div className="p-8">
      <Link
        href="/essays"
        className="mb-4 inline-flex items-center gap-1 text-sm text-[var(--muted)] hover:text-[var(--foreground)]"
      >
        <ArrowLeft className="h-4 w-4" /> 返回文书列表
      </Link>
      <div className="mb-6 rounded-xl border border-[var(--border)] bg-[var(--card)] p-5">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-xl font-bold">
              {application.program.titleZh || application.program.titleEn}
            </h1>
            <p className="text-sm text-[var(--muted)] mt-1">
              {application.program.school.nameZh} · {application.tier} · 匹配分{" "}
              {application.matchScore}
            </p>
            <div className="mt-2 flex flex-wrap gap-3 text-xs text-[var(--muted)]">
              <span>学费 {formatHKD(application.program.tuitionFeeHkd)}</span>
              <span>截止 {formatDate(application.deadline)}</span>
              <span>IELTS ≥{application.program.ieltsMin || "—"}</span>
            </div>
          </div>
          {application.program.applicationUrl && (
            <a
              href={application.program.applicationUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] px-3 py-1.5 text-xs hover:bg-[var(--card-hover)]"
            >
              申请链接 <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>
        {application.program.requirements && (
          <div className="mt-3 rounded-lg bg-[var(--background)] p-3">
            <p className="text-xs text-[var(--muted)] mb-1">项目要求</p>
            <p className="text-sm">{application.program.requirements}</p>
          </div>
        )}
      </div>
      <EssayEditor
        applicationId={application.id}
        existingEssays={application.essays.map((e) => ({
          id: e.id,
          type: e.type,
          version: e.version,
          content: e.content,
          wordCount: e.wordCount,
          status: e.status,
          provider: e.provider,
          createdAt: e.createdAt.toISOString(),
        }))}
        profile={profileData}
        program={programPreview}
      />
    </div>
  );
}
