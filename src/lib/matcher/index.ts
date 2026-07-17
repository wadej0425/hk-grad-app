// 匹配引擎入口

import prisma from "@/lib/prisma";
import type { StudentProfile, Program, Application } from "@/generated/prisma/client";
import { calculateMatch } from "./score";
import { toJSON } from "@/lib/types";
import type { MatchDetail } from "@/lib/types";

export interface MatchResult {
  program: Program & { school: { id: string; nameZh: string; shortName: string; ranking: number | null } };
  detail: MatchDetail;
}

/** 对所有项目跑匹配 */
export async function matchAllPrograms(profile: StudentProfile): Promise<{
  reach: MatchResult[];
  match: MatchResult[];
  safety: MatchResult[];
  notRecommended: MatchResult[];
}> {
  const programs = await prisma.program.findMany({
    where: { isActive: true },
    include: { school: { select: { id: true, nameZh: true, shortName: true, ranking: true } } },
  });

  const results: MatchResult[] = programs.map((program) => ({
    program,
    detail: calculateMatch(profile, program),
  }));

  // 按总分排序
  results.sort((a, b) => b.detail.total - a.detail.total);

  return {
    reach: results.filter((r) => r.detail.tier === "reach"),
    match: results.filter((r) => r.detail.tier === "match"),
    safety: results.filter((r) => r.detail.tier === "safety"),
    notRecommended: results.filter((r) => r.detail.tier === "not_recommended"),
  };
}

/** 将匹配结果写入 Application 表 */
export async function saveMatchResults(
  profileId: string,
  results: { reach: MatchResult[]; match: MatchResult[]; safety: MatchResult[] }
) {
  // 清除旧的 planning 状态申请
  await prisma.application.deleteMany({
    where: { profileId, status: "planning" },
  });

  const all = [
    ...results.reach.map((r) => ({ ...r, tier: "reach" as const })),
    ...results.match.map((r) => ({ ...r, tier: "match" as const })),
    ...results.safety.map((r) => ({ ...r, tier: "safety" as const })),
  ];

  for (const item of all) {
    // 检查是否已有该项目的申请
    const existing = await prisma.application.findFirst({
      where: { profileId, programId: item.program.id },
    });

    if (existing) {
      // 更新匹配分
      await prisma.application.update({
        where: { id: existing.id },
        data: {
          tier: item.tier,
          matchScore: item.detail.total,
          matchDetail: toJSON(item.detail),
        },
      });
    } else {
      await prisma.application.create({
        data: {
          profileId,
          programId: item.program.id,
          tier: item.tier,
          matchScore: item.detail.total,
          matchDetail: toJSON(item.detail),
          status: "planning",
          deadline: item.program.deadlineMain,
        },
      });
    }
  }
}
