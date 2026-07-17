// 共享类型与 JSON 字段读写 helper（SQLite 不支持原生数组/对象）

/** 安全解析 JSON 字符串，失败返回 fallback */
export function parseJSON<T>(value: string | null | undefined, fallback: T): T {
  if (!value) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

/** 安全序列化为 JSON 字符串 */
export function toJSON(value: unknown): string {
  return JSON.stringify(value ?? []);
}

// ===== 经历条目类型 =====
export interface ExperienceItem {
  org?: string;
  role?: string;
  duration?: string;
  desc?: string;
}

export interface AwardItem {
  title?: string;
  date?: string;
  desc?: string;
}

// ===== IELTS 小分 =====
export interface IeltsSubScores {
  L?: number;
  R?: number;
  W?: number;
  S?: number;
}

// ===== 材料清单条目 =====
export interface MaterialItem {
  name: string;
  required: boolean;
  done: boolean;
  url?: string;
  notes?: string;
}

// ===== 匹配明细 =====
export interface MatchDetail {
  academic: number;
  language: number;
  standardized: number;
  majorRelevance: number;
  experience: number;
  total: number;
  tier: "reach" | "match" | "safety" | "not_recommended";
  hardFail?: string[];
}

// ===== 院校层次映射 =====
export type UndergradTier = "985" | "211" | "双一流" | "双非" | "海本";

export const TIER_SCORES: Record<UndergradTier, number> = {
  "985": 95,
  "211": 85,
  双一流: 80,
  双非: 65,
  海本: 75,
};

// ===== 申请状态枚举 =====
export const APPLICATION_STATUS = {
  planning: "规划中",
  preparing: "准备中",
  submitted: "已投递",
  under_review: "审核中",
  interview: "面试中",
  offer: "已录取",
  waitlist: "候补",
  rejected: "已拒绝",
  withdrawn: "已撤回",
} as const;

// ===== 文书类型 =====
export const ESSAY_TYPES = {
  PS: "个人陈述 (Personal Statement)",
  SOP: "目的陈述 (Statement of Purpose)",
  CV: "简历 (Curriculum Vitae)",
  RL: "推荐信 (Recommendation Letter)",
  additional: "附加文书",
} as const;
