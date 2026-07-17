import { NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { getProvider } from "@/lib/essay";
import { buildEssayPrompt } from "@/lib/essay/prompts";
import type { StudentProfile } from "@/generated/prisma/client";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const {
      applicationId,
      essayType,
      wordLimit,
      contextOverrides,
      syncToProfile,
    } = await req.json();

    if (!applicationId || !essayType) {
      return Response.json(
        { error: "缺少 applicationId 或 essayType" },
        { status: 400 }
      );
    }

    // 获取上下文
    const application = await prisma.application.findUnique({
      where: { id: applicationId },
      include: { program: { include: { school: true } }, profile: true },
    });

    if (!application) {
      return Response.json({ error: "申请记录不存在" }, { status: 404 });
    }

    // 合并 contextOverrides（如果有）
    let profileForPrompt = application.profile;
    if (contextOverrides && Object.keys(contextOverrides).length > 0) {
      // 创建合并后的 profile 对象用于 Prompt 构建
      profileForPrompt = {
        ...application.profile,
        ...contextOverrides,
      } as StudentProfile;
    }

    // 构建 Prompt（使用合并后的 profile）
    const messages = buildEssayPrompt({
      profile: profileForPrompt,
      program: application.program,
      school: application.program.school,
      essayType,
      wordLimit: wordLimit || (essayType === "PS" ? 800 : 1000),
    });

    // 获取 provider 并流式调用
    const provider = getProvider();
    const stream = await provider.chatStream(messages, {
      temperature: 0.7,
      maxTokens: wordLimit ? Math.ceil(wordLimit * 2.5) : 4000,
    });

    // 转为 SSE 流
    const encoder = new TextEncoder();
    let fullContent = "";
    const promptTokens = 0;
    let completionTokens = 0;

    const readable = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of stream) {
            const delta = chunk.choices[0]?.delta?.content || "";
            if (delta) {
              fullContent += delta;
              completionTokens++;
              controller.enqueue(
                encoder.encode(`data: ${JSON.stringify({ content: delta })}\n\n`)
              );
            }
          }

          // 保存文书到数据库（同时保存实际使用的 promptText）
          const promptText = messages
            .map((m) => `[${m.role}]\n${m.content}`)
            .join("\n\n");

          const existingVersion = await prisma.essay.count({
            where: { applicationId },
          });

          await prisma.essay.create({
            data: {
              applicationId,
              type: essayType,
              content: fullContent,
              wordCount: fullContent.split(/\s+/).filter(Boolean).length,
              version: existingVersion + 1,
              status: "generated",
              provider: provider.name,
              model: provider.model,
              promptTokens,
              completionTokens,
              promptText,
            },
          });

          // 如果用户选择同步到档案，将修改写回 StudentProfile
          if (
            syncToProfile === true &&
            contextOverrides &&
            Object.keys(contextOverrides).length > 0
          ) {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            await prisma.studentProfile.update({
              where: { id: application.profile.id },
              data: contextOverrides as Record<string, unknown>,
            });
          }

          controller.enqueue(
            encoder.encode(
              `data: ${JSON.stringify({
                done: true,
                synced: syncToProfile === true,
              })}\n\n`
            )
          );
          controller.close();
        } catch (err: unknown) {
          const message =
            err instanceof Error ? err.message : "流处理异常";
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify({ error: message })}\n\n`)
          );
          controller.close();
        }
      },
    });

    return new Response(readable, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "未知错误";
    console.error("LLM stream error:", err);
    return Response.json({ error: message }, { status: 500 });
  }
}
