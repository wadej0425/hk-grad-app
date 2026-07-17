import prisma from "@/lib/prisma";
import { ProfileForm } from "./profile-form";

export default async function ProfilePage() {
  const profile = await prisma.studentProfile.findFirst();

  return (
    <div className="p-8 max-w-3xl">
      <h1 className="text-2xl font-bold mb-1">学生档案</h1>
      <p className="text-sm text-[var(--muted)] mb-8">填写你的背景信息，用于智能匹配学校</p>

      <ProfileForm profile={profile ? { ...profile } : null} />
    </div>
  );
}
