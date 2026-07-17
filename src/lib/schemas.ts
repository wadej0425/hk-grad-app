import { z } from "zod";

export const profileSchema = z.object({
  name: z.string().min(1, "请输入姓名"),
  targetDegree: z.string().default("硕士"),
  intakeTerm: z.string().default("2026-27 Fall"),
  undergradSchool: z.string().min(1, "请输入本科院校"),
  undergradTier: z.enum(["985", "211", "双一流", "双非", "海本"]),
  undergradCountry: z.string().default("CN"),
  undergradMajor: z.string().min(1, "请输入本科专业"),
  undergradDegree: z.string().default("学士"),
  undergradGpa: z.preprocess(
    (v) => (v === "" || v === null || v === undefined ? null : Number(v)),
    z.number().min(0, "GPA 不能为负").max(4.0, "GPA 最大 4.0").nullable()
  ),
  undergradGpaScale: z.preprocess(
    (v) => (v === "" || v === null || v === undefined ? 4.0 : Number(v)),
    z.number().min(0).max(10)
  ),
  undergradGpaPercent: z.preprocess(
    (v) => (v === "" || v === null || v === undefined ? null : Number(v)),
    z.number().min(0).max(100).nullable()
  ),
  undergradRank: z.string().nullable().default(null),
  ieltsOverall: z.preprocess(
    (v) => (v === "" || v === null || v === undefined ? null : Number(v)),
    z.number().min(0, "不能为负").max(9, "满分 9").nullable()
  ),
  ieltsSub: z.string().nullable().default(null),
  toeflTotal: z.preprocess(
    (v) => (v === "" || v === null || v === undefined ? null : Number(v)),
    z.number().min(0).max(120).nullable()
  ),
  greScore: z.preprocess(
    (v) => (v === "" || v === null || v === undefined ? null : Number(v)),
    z.number().min(260).max(340).nullable()
  ),
  gmatScore: z.preprocess(
    (v) => (v === "" || v === null || v === undefined ? null : Number(v)),
    z.number().min(200).max(800).nullable()
  ),
  internships: z.string().nullable().default(null),
  research: z.string().nullable().default(null),
  projects: z.string().nullable().default(null),
  workExperience: z.string().nullable().default(null),
  awards: z.string().nullable().default(null),
  targetMajors: z.string().nullable().default(null),
  targetSchools: z.string().nullable().default(null),
  budgetHkd: z.preprocess(
    (v) => (v === "" || v === null || v === undefined ? null : Number(v)),
    z.number().min(0).nullable()
  ),
  otherNotes: z.string().nullable().default(null),
});

export type ProfileFormData = z.infer<typeof profileSchema>;
