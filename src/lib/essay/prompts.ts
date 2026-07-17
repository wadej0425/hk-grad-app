// 文书 Prompt 模板 — 三段式结构

import type { StudentProfile, Program, School } from "@/generated/prisma/client";
import type { ChatMessage } from "./provider";
import { parseJSON, type ExperienceItem, type AwardItem } from "@/lib/types";

interface EssayContext {
  profile: StudentProfile;
  program: Program;
  school: School;
  essayType: string; // PS / SOP
  wordLimit?: number;
}

/** 构建文书生成的 Prompt */
export function buildEssayPrompt(ctx: EssayContext): ChatMessage[] {
  const { profile, program, school, essayType, wordLimit } = ctx;

  // 解析经历
  const internships = parseJSON<ExperienceItem[]>(profile.internships, []);
  const research = parseJSON<ExperienceItem[]>(profile.research, []);
  const projects = parseJSON<ExperienceItem[]>(profile.projects, []);
  const workExperience = parseJSON<ExperienceItem[]>(profile.workExperience, []);
  const awards = parseJSON<AwardItem[]>(profile.awards, []);

  const formatExp = (items: ExperienceItem[], label: string) => {
    if (!items.length) return `无${label}`;
    return items.map((i, idx) =>
      `${idx + 1}. ${i.org || ""} - ${i.role || ""}（${i.duration || ""}）：${i.desc || ""}`
    ).join("\n");
  };

  const systemPrompt = `你是一位资深留学文书顾问，擅长为申请香港研究生的学生撰写个性化 ${essayType}。
你的写作要求：
1. 使用英文撰写，地道学术表达
2. 避免套话与 AI 痕迹，杜绝泛泛而谈
3. 紧扣目标项目的特色与要求
4. 用具体经历佐证能力与动机（STAR 法）
5. 控制字数在 ${wordLimit || 800} 词以内
6. 分段清晰，有清晰的动机—经历—目标主线
7. 体现对目标项目的针对性研究，不要写成通用文书`;

  const contextPrompt = `## 目标项目
- 学校：${school.nameZh}（${school.nameEn}，QS #${school.ranking || "N/A"}）
- 项目：${program.titleEn}（${program.degreeType}）
- 项目类别：${program.category}
- 学制：${program.duration || "N/A"}
- 项目要求：${program.requirements || "见下方"}
- GPA 要求：${program.gpaRequirement || "B average"}
- 语言要求：${program.ieltsMin ? `IELTS ${program.ieltsMin}` : ""} ${program.toeflMin ? `/ TOEFL ${program.toeflMin}` : ""}
${program.gmatRequired ? "- 需要 GMAT 成绩\n" : ""}${program.greRequired ? "- 需要 GRE 成绩\n" : ""}

## 学生档案
- 姓名：${profile.name}
- 本科：${profile.undergradSchool}（${profile.undergradTier}）${profile.undergradCountry ? `，${profile.undergradCountry}` : ""}
- 专业：${profile.undergradMajor}
- GPA：${profile.undergradGpa ? `${profile.undergradGpa}/${profile.undergradGpaScale || 4.0}` : ""} ${profile.undergradGpaPercent ? `（百分制 ${profile.undergradGpaPercent}）` : ""}
${profile.undergradRank ? `- 专业排名：${profile.undergradRank}\n` : ""}- 语言成绩：${profile.ieltsOverall ? `IELTS ${profile.ieltsOverall}` : ""} ${profile.toeflTotal ? `/ TOEFL ${profile.toeflTotal}` : ""}
${profile.gmatScore ? `- GMAT：${profile.gmatScore}\n` : ""}${profile.greScore ? `- GRE：${profile.greScore}\n` : ""}
## 相关经历
### 实习经历
${formatExp(internships, "实习")}

### 科研经历
${formatExp(research, "科研")}

### 项目经历
${formatExp(projects, "项目")}

### 工作经历
${formatExp(workExperience, "工作")}

### 获奖经历
${awards.length ? awards.map((a, i) => `${i + 1}. ${a.title || ""}（${a.date || ""}）：${a.desc || ""}`).join("\n") : "无获奖"}

## 申请动机
${profile.otherNotes || "学生未提供特殊动机说明，请根据项目特色合理推断"}`;

  const userPrompt = `请为该学生申请 ${school.nameZh} 的 ${program.titleEn} 项目撰写一份 ${essayType === "PS" ? "Personal Statement" : "Statement of Purpose"}。

写作结构要求：
1. 开头（约150词）：点明申请该项目的具体动机。结合项目特色（如课程设置、研究方向、地理位置），不要写"贵校是世界顶尖大学"这类套话。
2. 主体（约400-500词）：用 2-3 段具体经历论证你的匹配度。每段用 STAR 法（情境-任务-行动-结果）展开，突出与项目方向相关的技能与成果。优先使用最相关的经历。
3. 结尾（约150词）：说明为何选择该项目（具体提到课程、教授或资源），以及毕业后的职业规划。

注意：
- 严格控制在 ${wordLimit || 800} 词以内
- 不要使用 "I am writing to apply for..." 这类模板化开头
- 体现对该项目的深度了解
- 确保文书真实可信，不编造经历`;

  return [
    { role: "system", content: systemPrompt },
    { role: "user", content: `${contextPrompt}\n\n---\n\n${userPrompt}` },
  ];
}
