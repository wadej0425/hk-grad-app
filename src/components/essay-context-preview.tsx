"use client";

import React, { useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  Eye,
  User,
  GraduationCap,
  FileText,
  Building,
  BookOpen,
  Briefcase,
  FlaskConical,
  FolderGit2,
  Award,
} from "lucide-react";

// ---- Types ----
export interface ProfileData {
  name: string;
  undergradSchool: string;
  undergradTier: string;
  undergradCountry: string;
  undergradMajor: string;
  undergradGpa: number | null;
  undergradGpaScale: number | null;
  undergradGpaPercent: number | null;
  undergradRank: string | null;
  ieltsOverall: number | null;
  toeflTotal: number | null;
  greScore: number | null;
  gmatScore: number | null;
  internships: string | null;
  research: string | null;
  projects: string | null;
  workExperience: string | null;
  awards: string | null;
  otherNotes: string | null;
}

interface ProgramPreview {
  titleZh: string | null;
  titleEn: string;
  school: { nameZh: string };
  category: string;
  degreeType: string;
}

interface Props {
  profile: ProfileData;
  program: ProgramPreview;
  overrides: Partial<ProfileData>;
  onChange: (field: string, value: string | number | null) => void;
  syncToProfile: boolean;
  onSyncToggle: (v: boolean) => void;
}

// ---- Helpers ----
function fieldVal(
  overrides: Partial<ProfileData>,
  profile: ProfileData,
  field: keyof ProfileData,
  fallback: string
): string {
  if (field in overrides) {
    const v = overrides[field];
    return v != null ? String(v) : fallback;
  }
  const v = profile[field];
  return v != null ? String(v) : fallback;
}

function fieldNum(
  overrides: Partial<ProfileData>,
  profile: ProfileData,
  field: keyof ProfileData
): string {
  if (field in overrides) {
    const v = overrides[field];
    return v != null ? String(v) : "";
  }
  const v = profile[field];
  return v != null ? String(v) : "";
}

function countExperiences(raw: string | null): number {
  if (!raw) return 0;
  try {
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr.length : 0;
  } catch {
    return raw.trim().length > 0 ? 1 : 0;
  }
}

// ---- Sub-components ----
function FieldSection({
  icon: Icon,
  title,
  children,
}: {
  icon: typeof User;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="mb-2 flex items-center gap-2">
        <Icon className="h-3.5 w-3.5 text-[var(--primary)]" />
        <span className="text-xs font-medium">{title}</span>
      </div>
      {children}
    </div>
  );
}

function FieldRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-0.5 block text-[10px] text-[var(--muted)]">
        {label}
      </label>
      {children}
    </div>
  );
}

// ---- Component ----
export function EssayContextPreview({
  profile,
  program,
  overrides,
  onChange,
  syncToProfile,
  onSyncToggle,
}: Props) {
  const [expanded, setExpanded] = useState(false);
  const [expSections, setExpSections] = useState<Record<string, boolean>>({});

  const toggleSection = (key: string) => {
    setExpSections((s) => {
      const next = { ...s };
      next[key] = !s[key];
      return next;
    });
  };

  // 折叠态摘要
  const parts: string[] = [];
  parts.push(fieldVal(overrides, profile, "name", "未填写"));
  const school = fieldVal(overrides, profile, "undergradSchool", "");
  const tier = fieldVal(overrides, profile, "undergradTier", "");
  if (school) parts.push(school + "(" + tier + ")");
  const gpaStr = fieldNum(overrides, profile, "undergradGpa");
  if (gpaStr) parts.push("GPA " + gpaStr);
  const ieltsStr = fieldNum(overrides, profile, "ieltsOverall");
  if (ieltsStr) parts.push("IELTS " + ieltsStr);
  const rawInternships = overrides.internships !== undefined
    ? overrides.internships
    : profile.internships;
  const internCount = countExperiences(rawInternships);
  if (internCount > 0) parts.push(internCount + "段实习");
  const rawResearch = overrides.research !== undefined
    ? overrides.research
    : profile.research;
  const researchCount = countExperiences(rawResearch);
  if (researchCount > 0) parts.push(researchCount + "个科研");

  const summary = parts.join(" \u00b7 ");

  const hasOverrides = Object.keys(overrides).length > 0;

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] overflow-hidden">
      {/* 折叠摘要栏 */}
      <button
        type="button"
        onClick={() => setExpanded(!expanded)}
        className="flex w-full items-center justify-between px-5 py-3 text-left hover:bg-[var(--card-hover)] transition-colors"
      >
        <div className="flex items-center gap-2 min-w-0">
          <Eye className="h-4 w-4 shrink-0 text-[var(--primary)]" />
          <span className="text-sm font-medium">
            生成上下文预览
            {hasOverrides && (
              <span className="ml-2 rounded bg-[var(--warning)]/15 px-1.5 py-0.5 text-[10px] text-[var(--warning)]">
                已修改
              </span>
            )}
          </span>
          <span className="text-xs text-[var(--muted)] truncate hidden sm:inline">
            {summary}
          </span>
        </div>
        {expanded ? (
          <ChevronUp className="h-4 w-4 shrink-0 text-[var(--muted)]" />
        ) : (
          <ChevronDown className="h-4 w-4 shrink-0 text-[var(--muted)]" />
        )}
      </button>

      {expanded && (
        <div className="border-t border-[var(--border)] px-5 py-4 space-y-4">
          <p className="text-xs text-[var(--muted)]">
            以下信息将用于生成文书。你可以在此页面修改，生成完成后可选择是否同步到学生档案。
          </p>

          {/* 项目信息 */}
          <div className="rounded-lg bg-[var(--background)] p-3">
            <div className="flex items-center gap-2 mb-2">
              <Building className="h-3.5 w-3.5 text-[var(--muted)]" />
              <span className="text-xs text-[var(--muted)]">目标项目（只读）</span>
            </div>
            <p className="text-sm">
              {program.school.nameZh} ·{" "}
              {program.titleZh || program.titleEn}
            </p>
            <p className="text-xs text-[var(--muted)] mt-0.5">
              {program.degreeType} · {program.category}
            </p>
          </div>

          {/* 基础信息 */}
          <FieldSection icon={User} title="基础信息">
            <div className="grid gap-3 sm:grid-cols-2">
              <FieldRow label="姓名">
                <input
                  className="w-full rounded border border-[var(--border)] bg-[var(--background)] px-2 py-1.5 text-xs outline-none focus:border-[var(--primary)]"
                  value={fieldVal(overrides, profile, "name", "")}
                  onChange={(e) => onChange("name", e.target.value)}
                />
              </FieldRow>
              <FieldRow label="本科院校">
                <input
                  className="w-full rounded border border-[var(--border)] bg-[var(--background)] px-2 py-1.5 text-xs outline-none focus:border-[var(--primary)]"
                  value={fieldVal(overrides, profile, "undergradSchool", "")}
                  onChange={(e) => onChange("undergradSchool", e.target.value)}
                />
              </FieldRow>
              <FieldRow label="院校层次">
                <select
                  className="w-full rounded border border-[var(--border)] bg-[var(--background)] px-2 py-1.5 text-xs outline-none focus:border-[var(--primary)]"
                  value={fieldVal(overrides, profile, "undergradTier", "双非")}
                  onChange={(e) => onChange("undergradTier", e.target.value)}
                >
                  {["985", "211", "双一流", "双非", "海本"].map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </FieldRow>
              <FieldRow label="本科专业">
                <input
                  className="w-full rounded border border-[var(--border)] bg-[var(--background)] px-2 py-1.5 text-xs outline-none focus:border-[var(--primary)]"
                  value={fieldVal(overrides, profile, "undergradMajor", "")}
                  onChange={(e) => onChange("undergradMajor", e.target.value)}
                />
              </FieldRow>
              <FieldRow label={"GPA (" + fieldVal(overrides, profile, "undergradGpaScale", "4.0") + " 分制)"}>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  max="10"
                  className="w-full rounded border border-[var(--border)] bg-[var(--background)] px-2 py-1.5 text-xs outline-none focus:border-[var(--primary)]"
                  value={fieldNum(overrides, profile, "undergradGpa")}
                  onChange={(e) =>
                    onChange(
                      "undergradGpa",
                      e.target.value ? parseFloat(e.target.value) : null
                    )
                  }
                />
              </FieldRow>
              <FieldRow label="专业排名">
                <input
                  className="w-full rounded border border-[var(--border)] bg-[var(--background)] px-2 py-1.5 text-xs outline-none focus:border-[var(--primary)]"
                  placeholder="如：前10%"
                  value={fieldVal(overrides, profile, "undergradRank", "")}
                  onChange={(e) =>
                    onChange("undergradRank", e.target.value || null)
                  }
                />
              </FieldRow>
            </div>
          </FieldSection>

          {/* 标化成绩 */}
          <FieldSection icon={GraduationCap} title="标化成绩">
            <div className="grid gap-3 sm:grid-cols-2">
              <FieldRow label="IELTS 总分">
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  max="9"
                  className="w-full rounded border border-[var(--border)] bg-[var(--background)] px-2 py-1.5 text-xs outline-none focus:border-[var(--primary)]"
                  value={fieldNum(overrides, profile, "ieltsOverall")}
                  onChange={(e) =>
                    onChange(
                      "ieltsOverall",
                      e.target.value ? parseFloat(e.target.value) : null
                    )
                  }
                />
              </FieldRow>
              <FieldRow label="TOEFL 总分">
                <input
                  type="number"
                  step="1"
                  min="0"
                  max="120"
                  className="w-full rounded border border-[var(--border)] bg-[var(--background)] px-2 py-1.5 text-xs outline-none focus:border-[var(--primary)]"
                  value={fieldNum(overrides, profile, "toeflTotal")}
                  onChange={(e) =>
                    onChange(
                      "toeflTotal",
                      e.target.value ? parseInt(e.target.value) : null
                    )
                  }
                />
              </FieldRow>
              <FieldRow label="GRE">
                <input
                  type="number"
                  step="1"
                  min="260"
                  max="340"
                  className="w-full rounded border border-[var(--border)] bg-[var(--background)] px-2 py-1.5 text-xs outline-none focus:border-[var(--primary)]"
                  value={fieldNum(overrides, profile, "greScore")}
                  onChange={(e) =>
                    onChange(
                      "greScore",
                      e.target.value ? parseInt(e.target.value) : null
                    )
                  }
                />
              </FieldRow>
              <FieldRow label="GMAT">
                <input
                  type="number"
                  step="10"
                  min="200"
                  max="800"
                  className="w-full rounded border border-[var(--border)] bg-[var(--background)] px-2 py-1.5 text-xs outline-none focus:border-[var(--primary)]"
                  value={fieldNum(overrides, profile, "gmatScore")}
                  onChange={(e) =>
                    onChange(
                      "gmatScore",
                      e.target.value ? parseInt(e.target.value) : null
                    )
                  }
                />
              </FieldRow>
            </div>
          </FieldSection>

          {/* 经历 */}
          <FieldSection icon={BookOpen} title="经历">
            <div className="space-y-2">
              {(
                [
                  ["internships", "实习经历", Briefcase] as const,
                  ["research", "科研经历", FlaskConical] as const,
                  ["projects", "项目经历", FolderGit2] as const,
                  ["workExperience", "工作经历", Briefcase] as const,
                  ["awards", "获奖经历", Award] as const,
                ] as readonly [string, string, typeof User][]
              ).map(([key, label, Icon]) => {
                const raw = key in overrides
                  ? (overrides as Record<string, unknown>)[key] as string | null
                  : (profile as Record<string, unknown>)[key] as string | null;
                const count = countExperiences(raw);
                const sectionOpen = expSections[key] || false;
                return (
                  <div key={key} className="rounded border border-[var(--border)]">
                    <button
                      type="button"
                      onClick={() => toggleSection(key)}
                      className="flex w-full items-center justify-between px-3 py-1.5 text-xs hover:bg-[var(--background)] transition-colors"
                    >
                      <span className="flex items-center gap-2">
                        <Icon className="h-3 w-3 text-[var(--muted)]" />
                        {label}
                        {count > 0 && (
                          <span className="text-[var(--primary)]">
                            {count}{" "}
                            {key === "awards"
                              ? "项"
                              : key === "research" || key === "projects"
                              ? "个"
                              : "段"}
                          </span>
                        )}
                      </span>
                      {sectionOpen ? (
                        <ChevronUp className="h-3 w-3 text-[var(--muted)]" />
                      ) : (
                        <ChevronDown className="h-3 w-3 text-[var(--muted)]" />
                      )}
                    </button>
                    {sectionOpen && (
                      <div className="border-t border-[var(--border)] px-3 py-2">
                        <textarea
                          rows={4}
                          className="w-full rounded border border-[var(--border)] bg-[var(--background)] px-2 py-1.5 text-xs outline-none focus:border-[var(--primary)]"
                          placeholder={"输入" + label + "..."}
                          value={raw || ""}
                          onChange={(e) =>
                            onChange(key, e.target.value || null)
                          }
                        />
                        <p className="mt-1 text-[10px] text-[var(--muted)]">
                          格式：JSON 数组。示例：
                          [{'\u201c'}org{'\u201d'}:{'\u201c'}XX公司{'\u201d'},{'\u201c'}role{'\u201d'}:{'\u201c'}实习生{'\u201d'},{'\u201c'}duration{'\u201d'}:{'\u201c'}2024.06-2024.09{'\u201d'},{'\u201c'}desc{'\u201d'}:{'\u201c'}负责...{'\u201d'}]
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </FieldSection>

          {/* 申请动机 */}
          <FieldSection icon={FileText} title="申请动机 / 个人陈述要点">
            <textarea
              rows={4}
              className="w-full rounded border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-xs outline-none focus:border-[var(--primary)]"
              placeholder="如：为什么选择该项目、职业规划、个人优势等..."
              value={fieldVal(overrides, profile, "otherNotes", "")}
              onChange={(e) => onChange("otherNotes", e.target.value || null)}
            />
          </FieldSection>

          {/* 同步开关 */}
          <div className="flex items-center justify-between rounded-lg bg-[var(--background)] px-4 py-3">
            <div>
              <span className="text-sm">将以上修改同步到学生档案</span>
              <p className="text-xs text-[var(--muted)] mt-0.5">
                开启后，生成完成后修改将持久化保存；关闭则仅影响本次文书生成
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={syncToProfile}
              onClick={() => onSyncToggle(!syncToProfile)}
              className={
                "relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full transition-colors " +
                (syncToProfile ? "bg-[var(--primary)]" : "bg-[var(--border)]")
              }
            >
              <span
                className={
                  "inline-block h-4 w-4 translate-y-0.5 rounded-full bg-white transition-transform " +
                  (syncToProfile ? "translate-x-[18px]" : "translate-x-0.5")
                }
              />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
