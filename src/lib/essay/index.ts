// 文书生成编排

import prisma from "@/lib/prisma";
import { getLLMProvider, type LLMProvider, type ChatMessage } from "./provider";
import { buildEssayPrompt } from "./prompts";

/** 获取生成文书所需的上下文 */
export async function getEssayContext(applicationId: string) {
  const application = await prisma.application.findUnique({
    where: { id: applicationId },
    include: {
      program: { include: { school: true } },
      profile: true,
    },
  });
  if (!application) throw new Error("申请记录不存在");
  return application;
}

/** 构建 Prompt */
export function buildPrompt(application: Awaited<ReturnType<typeof getEssayContext>>, essayType: string, wordLimit?: number) {
  return buildEssayPrompt({
    profile: application.profile,
    program: application.program,
    school: application.program.school,
    essayType,
    wordLimit: wordLimit || (essayType === "PS" ? 800 : 1000),
  });
}

/** 获取 LLM provider */
export function getProvider(): LLMProvider {
  return getLLMProvider();
}

/** 统计字数 */
export function countWords(text: string): number {
  // 去除 HTML 标签后统计英文单词 + 中文字符
  const plain = text.replace(/<[^>]+>/g, " ").replace(/[#*`]/g, "");
  const englishWords = (plain.match(/[a-zA-Z]+/g) || []).length;
  return englishWords;
}
