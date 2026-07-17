// LLM Provider 抽象 — 智谱 GLM / DeepSeek 均兼容 OpenAI SDK

import OpenAI from "openai";
import type { Stream } from "openai/streaming";

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface LLMProvider {
  name: string;
  model: string;
  client: OpenAI;
  /** 非流式调用 */
  chat(messages: ChatMessage[], options?: { temperature?: number; maxTokens?: number }): Promise<{
    content: string;
    promptTokens: number;
    completionTokens: number;
  }>;
  /** 流式调用 */
  chatStream(
    messages: ChatMessage[],
    options?: { temperature?: number; maxTokens?: number }
  ): Promise<Stream<OpenAI.Chat.Completions.ChatCompletionChunk>>;
}

// ============ 智谱 GLM ============
export class GlmProvider implements LLMProvider {
  name = "glm";
  model = process.env.GLM_MODEL || "glm-4.6";
  client: OpenAI;

  constructor() {
    this.client = new OpenAI({
      apiKey: process.env.ZAI_API_KEY || "placeholder",
      baseURL: process.env.GLM_BASE_URL || "https://open.bigmodel.cn/api/paas/v4/",
    });
  }

  async chat(messages: ChatMessage[], options?: { temperature?: number; maxTokens?: number }) {
    const res = await this.client.chat.completions.create({
      model: this.model,
      messages,
      temperature: options?.temperature ?? 0.7,
      max_tokens: options?.maxTokens ?? 4000,
    });
    return {
      content: res.choices[0]?.message?.content || "",
      promptTokens: res.usage?.prompt_tokens || 0,
      completionTokens: res.usage?.completion_tokens || 0,
    };
  }

  async chatStream(messages: ChatMessage[], options?: { temperature?: number; maxTokens?: number }) {
    return this.client.chat.completions.create({
      model: this.model,
      messages,
      temperature: options?.temperature ?? 0.7,
      max_tokens: options?.maxTokens ?? 4000,
      stream: true,
    });
  }
}

// ============ DeepSeek ============
export class DeepSeekProvider implements LLMProvider {
  name = "deepseek";
  model = process.env.DEEPSEEK_MODEL || "deepseek-chat";
  client: OpenAI;

  constructor() {
    this.client = new OpenAI({
      apiKey: process.env.DEEPSEEK_API_KEY || "placeholder",
      baseURL: process.env.DEEPSEEK_BASE_URL || "https://api.deepseek.com",
    });
  }

  async chat(messages: ChatMessage[], options?: { temperature?: number; maxTokens?: number }) {
    const res = await this.client.chat.completions.create({
      model: this.model,
      messages,
      temperature: options?.temperature ?? 0.7,
      max_tokens: options?.maxTokens ?? 4000,
    });
    return {
      content: res.choices[0]?.message?.content || "",
      promptTokens: res.usage?.prompt_tokens || 0,
      completionTokens: res.usage?.completion_tokens || 0,
    };
  }

  async chatStream(messages: ChatMessage[], options?: { temperature?: number; maxTokens?: number }) {
    return this.client.chat.completions.create({
      model: this.model,
      messages,
      temperature: options?.temperature ?? 0.7,
      max_tokens: options?.maxTokens ?? 4000,
      stream: true,
    });
  }
}

// ============ 工厂 ============
export function getLLMProvider(): LLMProvider {
  const provider = process.env.LLM_PROVIDER || "glm";
  switch (provider) {
    case "deepseek":
      return new DeepSeekProvider();
    case "glm":
    default:
      return new GlmProvider();
  }
}
