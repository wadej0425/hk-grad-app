// 匹配评分与分档逻辑

import type { StudentProfile, Program } from "@/generated/prisma/client";
import type { MatchDetail } from "@/lib/types";
import {
  checkHardFailures,
  scoreAcademic,
  scoreLanguage,
  scoreStandardized,
  scoreMajorRelevance,
  scoreExperience,
} from "./rules";

// 维度权重
const WEIGHTS = {
  academic: 0.30,
  language: 0.15,
  standardized: 0.10,
  majorRelevance: 0.20,
  experience: 0.15,
};
// 剩余 10% 作为"弹性分"（鼓励有完整档案的学生）
const BONUS_WEIGHT = 0.10;

/** 计算单个项目的匹配明细 */
export function calculateMatch(profile: StudentProfile, program: Program): MatchDetail {
  // 硬门槛
  const hardFails = checkHardFailures(profile, program);

  // 各维度得分
  const academic = scoreAcademic(profile);
  const language = scoreLanguage(profile, program);
  const standardized = scoreStandardized(profile, program);
  const majorRelevance = scoreMajorRelevance(profile, program);
  const experience = scoreExperience(profile);

  // 加权总分
  const weighted =
    academic * WEIGHTS.academic +
    language * WEIGHTS.language +
    standardized * WEIGHTS.standardized +
    majorRelevance * WEIGHTS.majorRelevance +
    experience * WEIGHTS.experience;

  // 弹性分：档案完整度奖励
  const bonus = Math.min(10, (weighted / 100) * 10) * BONUS_WEIGHT * 10;
  const total = Math.round(weighted + bonus);

  // 分档（基于 difficulty 系数）
  let tier: MatchDetail["tier"];
  const threshold = program.difficulty || 1.0;

  if (hardFails.length > 0) {
    tier = "not_recommended";
  } else if (total >= 80 * threshold) {
    tier = "reach";
  } else if (total >= 65 * threshold) {
    tier = "match";
  } else if (total >= 50) {
    tier = "safety";
  } else {
    tier = "not_recommended";
  }

  return {
    academic,
    language,
    standardized,
    majorRelevance,
    experience,
    total: Math.min(100, total),
    tier,
    hardFail: hardFails.length > 0 ? hardFails : undefined,
  };
}
