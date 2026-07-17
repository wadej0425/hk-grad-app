"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { profileSchema } from "@/lib/schemas";

export async function saveProfile(formData: FormData) {
  const raw = Object.fromEntries(formData.entries());
  const parsed = profileSchema.safeParse(raw);

  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message || "数据校验失败，请检查输入",
    };
  }

  const data = parsed.data;
  const id = formData.get("id") as string | null;

  try {
    if (id) {
      await prisma.studentProfile.update({ where: { id }, data });
    } else {
      const existing = await prisma.studentProfile.findFirst();
      if (existing) {
        await prisma.studentProfile.update({ where: { id: existing.id }, data });
      } else {
        await prisma.studentProfile.create({ data });
      }
    }

    revalidatePath("/");
    revalidatePath("/profile");
    revalidatePath("/match");

    return { success: true, message: "档案保存成功" };
  } catch (e) {
    return {
      success: false,
      message: e instanceof Error ? e.message : "保存失败，请稍后重试",
    };
  }
}
