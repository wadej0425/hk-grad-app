"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { profileSchema, type ProfileFormData } from "@/lib/schemas";
import { saveProfile } from "@/actions/profile";
import { useToastAction } from "@/hooks/use-toast-action";
import { SubmitButton } from "@/components/ui/submit-button";
import { TextField, SelectField, TextareaField } from "@/components/ui/form-field";
import { User, GraduationCap, Globe, Award, Target } from "lucide-react";
import type { LucideIcon } from "lucide-react";

interface Props {
  profile: Record<string, unknown> | null;
}

export function ProfileForm({ profile }: Props) {
  const router = useRouter();
  const toast = useToastAction();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const form = useForm<any>({
    defaultValues: {
      name: profile?.name ?? "",
      targetDegree: profile?.targetDegree ?? "硕士",
      intakeTerm: profile?.intakeTerm ?? "2026-27 Fall",
      undergradSchool: profile?.undergradSchool ?? "",
      undergradTier: profile?.undergradTier ?? "双非",
      undergradCountry: profile?.undergradCountry ?? "CN",
      undergradMajor: profile?.undergradMajor ?? "",
      undergradDegree: profile?.undergradDegree ?? "学士",
      undergradGpa: profile?.undergradGpa ?? null,
      undergradGpaScale: profile?.undergradGpaScale ?? 4.0,
      undergradGpaPercent: profile?.undergradGpaPercent ?? null,
      undergradRank: profile?.undergradRank ?? null,
      ieltsOverall: profile?.ieltsOverall ?? null,
      ieltsSub: profile?.ieltsSub ?? null,
      toeflTotal: profile?.toeflTotal ?? null,
      greScore: profile?.greScore ?? null,
      gmatScore: profile?.gmatScore ?? null,
      internships: profile?.internships ?? null,
      research: profile?.research ?? null,
      projects: profile?.projects ?? null,
      workExperience: profile?.workExperience ?? null,
      awards: profile?.awards ?? null,
      targetMajors: profile?.targetMajors ?? null,
      targetSchools: profile?.targetSchools ?? null,
      budgetHkd: profile?.budgetHkd ?? null,
      otherNotes: profile?.otherNotes ?? null,
    },
  });

  const { register, handleSubmit, formState: { errors } } = form;

  async function onSubmit(data: ProfileFormData) {
    const formData = new FormData();
    if (profile?.id) formData.set("id", String(profile.id));
    Object.entries(data).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        formData.set(key, value.toString());
      }
    });

    await toast(() => saveProfile(formData), "保存中...");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {profile?.id ? <input type="hidden" name="id" value={String(profile.id)} /> : null}

      <Section icon={User} title="基础信息">
        <TextField label="姓名" name="name" placeholder="你的名字" required register={register} error={errors.name} defaultValue={profile?.name} />
        <TextField label="目标学位" name="targetDegree" register={register} error={errors.targetDegree} defaultValue={profile?.targetDegree ?? "硕士"} />
        <TextField label="目标入学" name="intakeTerm" register={register} error={errors.intakeTerm} defaultValue={profile?.intakeTerm ?? "2026-27 Fall"} />
      </Section>

      <Section icon={GraduationCap} title="本科背景">
        <TextField label="本科院校" name="undergradSchool" placeholder="如：北京大学" required register={register} error={errors.undergradSchool} defaultValue={profile?.undergradSchool} />
        <div className="grid grid-cols-2 gap-3">
          <SelectField label="院校层次" name="undergradTier" options={["985", "211", "双一流", "双非", "海本"]} register={register} error={errors.undergradTier} defaultValue={profile?.undergradTier ?? "双非"} />
          <TextField label="国家/地区" name="undergradCountry" register={register} error={errors.undergradCountry} defaultValue={profile?.undergradCountry ?? "CN"} />
        </div>
        <TextField label="本科专业" name="undergradMajor" placeholder="如：计算机科学" required register={register} error={errors.undergradMajor} defaultValue={profile?.undergradMajor} />
        <div className="grid grid-cols-3 gap-3">
          <TextField label="GPA（4.0制）" name="undergradGpa" type="number" step="0.01" placeholder="3.5" register={register} error={errors.undergradGpa} defaultValue={profile?.undergradGpa ?? ""} />
          <TextField label="GPA满分" name="undergradGpaScale" type="number" step="0.1" register={register} error={errors.undergradGpaScale} defaultValue={profile?.undergradGpaScale ?? 4.0} />
          <TextField label="百分制GPA" name="undergradGpaPercent" type="number" step="0.1" placeholder="85" register={register} error={errors.undergradGpaPercent} defaultValue={profile?.undergradGpaPercent ?? ""} />
        </div>
        <TextField label="专业排名" name="undergradRank" placeholder="如：前10% 或 3/120" register={register} error={errors.undergradRank} defaultValue={profile?.undergradRank ?? ""} />
      </Section>

      <Section icon={Globe} title="语言与标化成绩">
        <div className="grid grid-cols-2 gap-3">
          <TextField label="IELTS 总分" name="ieltsOverall" type="number" step="0.5" placeholder="7.0" register={register} error={errors.ieltsOverall} defaultValue={profile?.ieltsOverall ?? ""} />
          <TextField label="TOEFL 总分" name="toeflTotal" type="number" placeholder="100" register={register} error={errors.toeflTotal} defaultValue={profile?.toeflTotal ?? ""} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <TextField label="GRE" name="greScore" type="number" placeholder="320" register={register} error={errors.greScore} defaultValue={profile?.greScore ?? ""} />
          <TextField label="GMAT" name="gmatScore" type="number" placeholder="700" register={register} error={errors.gmatScore} defaultValue={profile?.gmatScore ?? ""} />
        </div>
      </Section>

      <Section icon={Award} title="个人经历">
        <TextareaField label="实习经历（每行一条：机构/职位/时长/描述）" name="internships" rows={3} register={register} error={errors.internships} defaultValue={profile?.internships} />
        <TextareaField label="科研经历" name="research" rows={3} register={register} error={errors.research} defaultValue={profile?.research} />
        <TextareaField label="项目经历" name="projects" rows={3} register={register} error={errors.projects} defaultValue={profile?.projects} />
        <TextareaField label="工作经历" name="workExperience" rows={3} register={register} error={errors.workExperience} defaultValue={profile?.workExperience} />
        <TextareaField label="获奖经历" name="awards" rows={2} register={register} error={errors.awards} defaultValue={profile?.awards} />
      </Section>

      <Section icon={Target} title="申请目标">
        <TextField label="目标专业方向（逗号分隔）" name="targetMajors" placeholder="如：金融,商业分析,计算机" register={register} error={errors.targetMajors} defaultValue={profile?.targetMajors ?? ""} />
        <TextField label="意向学校（逗号分隔）" name="targetSchools" placeholder="如：HKU,CUHK,HKUST" register={register} error={errors.targetSchools} defaultValue={profile?.targetSchools ?? ""} />
        <TextField label="预算（港币）" name="budgetHkd" type="number" placeholder="400000" register={register} error={errors.budgetHkd} defaultValue={profile?.budgetHkd ?? ""} />
        <TextareaField label="其它说明（申请动机、特殊偏好等）" name="otherNotes" rows={3} register={register} error={errors.otherNotes} defaultValue={profile?.otherNotes} />
      </Section>

      <SubmitButton className="w-full" pendingText="保存中..." size="lg">
        {profile ? "保存修改" : "创建档案"}
      </SubmitButton>
    </form>
  );
}

function Section({ icon: Icon, title, children }: { icon: LucideIcon; title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5">
      <div className="mb-4 flex items-center gap-2">
        <Icon className="h-4 w-4 text-[var(--primary)]" />
        <h2 className="font-semibold">{title}</h2>
      </div>
      <div className="space-y-3">{children}</div>
    </div>
  );
}
