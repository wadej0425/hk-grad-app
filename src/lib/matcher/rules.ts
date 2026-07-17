// 匹配规则定义 — 硬门槛 + 软评分维度

import type { StudentProfile, Program } from "@/generated/prisma/client";
import { TIER_SCORES, type UndergradTier, type MatchDetail } from "@/lib/types";

/** 硬门槛检查 — 不满足则标记 unqualified */
export function checkHardFailures(profile: StudentProfile, program: Program): string[] {
  const fails: string[] = [];

  // IELTS 门槛
  if (program.ieltsMin && profile.ieltsOverall && profile.ieltsOverall < program.ieltsMin) {
    fails.push(`IELTS ${profile.ieltsOverall} < 要求 ${program.ieltsMin}`);
  }
  // TOEFL 门槛
  if (program.toeflMin && profile.toeflTotal && profile.toeflTotal < program.toeflMin) {
    fails.push(`TOEFL ${profile.toeflTotal} < 要求 ${program.toeflMin}`);
  }
  // GMAT 要求但未提供
  if (program.gmatRequired && !profile.gmatScore) {
    fails.push("项目要求 GMAT 但未提供成绩");
  }
  // GRE 要求但未提供
  if (program.greRequired && !profile.greScore) {
    fails.push("项目要求 GRE 但未提供成绩");
  }

  return fails;
}

/** 院校层次得分（0-100） */
function scoreUndergradTier(tier: string): number {
  return TIER_SCORES[tier as UndergradTier] ?? 60;
}

/** GPA 得分（0-100），优先用百分制，否则用 4.0 制换算 */
function scoreGPA(profile: StudentProfile): number {
  if (profile.undergradGpaPercent != null) {
    if (profile.undergradGpaPercent >= 90) return 95;
    if (profile.undergradGpaPercent >= 85) return 85;
    if (profile.undergradGpaPercent >= 80) return 75;
    if (profile.undergradGpaPercent >= 75) return 65;
    return 50;
  }
  if (profile.undergradGpa != null) {
    const scale = profile.undergradGpaScale || 4.0;
    const pct = (profile.undergradGpa / scale) * 100;
    if (pct >= 90) return 95;
    if (pct >= 85) return 85;
    if (pct >= 80) return 75;
    if (pct >= 75) return 65;
    return 50;
  }
  return 50;
}

/** 学术背景综合得分（权重 30%） */
export function scoreAcademic(profile: StudentProfile): number {
  const tierScore = scoreUndergradTier(profile.undergradTier);
  const gpaScore = scoreGPA(profile);
  return Math.round(tierScore * 0.5 + gpaScore * 0.5);
}

/** 语言得分（权重 15%） */
export function scoreLanguage(profile: StudentProfile, program: Program): number {
  if (!profile.ieltsOverall && !profile.toeflTotal) return 50;
  let score = 70; // 达标基线

  if (program.ieltsMin && profile.ieltsOverall) {
    const diff = profile.ieltsOverall - program.ieltsMin;
    score = 70 + Math.round(diff * 20); // 每超 0.5 分 +10
  }
  return Math.min(100, Math.max(0, score));
}

/** 标化得分（权重 10%） */
export function scoreStandardized(profile: StudentProfile, program: Program): number {
  if (!program.gmatRequired && !program.greRequired) {
    return 80; // 不要求标化，给基础分
  }
  let score = 50;
  if (program.gmatRequired && profile.gmatScore) {
    score = profile.gmatScore >= 700 ? 95 : profile.gmatScore >= 650 ? 80 : 60;
  }
  if (program.greRequired && profile.greScore) {
    score = profile.greScore >= 325 ? 95 : profile.greScore >= 315 ? 80 : 60;
  }
  return score;
}

/** 专业相关性得分（权重 20%） */
export function scoreMajorRelevance(profile: StudentProfile, program: Program): number {
  const major = (profile.undergradMajor || "").toLowerCase();
  const category = program.category;
  const title = (program.titleEn + " " + (program.titleZh || "")).toLowerCase();

  // 关键词映射
  const keywordMap: Record<string, string[]> = {
    商科: ["金融", "finance", "经济", "econ", "管理", "manage", "market", "营销", "会计", "account", "business", "商"],
    计算机: ["计算机", "computer", "软件", "software", "数据", "data", "信息", "inform", "ai", "人工智能", "机器学习", "machine", "编程"],
    教育: ["教育", "educ", "teach", "教学", "师范", "pedagog"],
    传媒: ["传媒", "commun", "新闻", "journal", "媒体", "media", "传播"],
    人文: ["中文", "chinese", "文学", "literat", "语言", "language", "历史", "histor", "哲学", "philos"],
    社科: ["社会", "soci", "心理", "psych", "政治", "polit", "人类", "anthro"],
    法学: ["法学", "law", "法律", "legal"],
  };

  const keywords = keywordMap[category] || [];
  let matches = 0;
  for (const kw of keywords) {
    if (major.includes(kw) || title.includes(kw)) matches++;
  }

  if (matches >= 3) return 95;
  if (matches >= 2) return 85;
  if (matches >= 1) return 70;
  // 跨专业但有相关经历也给一定分数
  return 45;
}

/** 经历相关性得分（权重 15%） */
export function scoreExperience(profile: StudentProfile): number {
  const fields = [profile.internships, profile.research, profile.projects, profile.workExperience, profile.awards];
  let filled = 0;
  let totalLength = 0;

  for (const f of fields) {
    if (f && f.trim().length > 0) {
      filled++;
      totalLength += f.trim().length;
    }
  }

  // 经历条目数 + 内容丰富度
  let score = 40 + filled * 12; // 每个经历维度 +12
  if (totalLength > 200) score += 10;
  if (totalLength > 500) score += 10;

  return Math.min(100, score);
}
