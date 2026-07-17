"use server";

import prisma from "@/lib/prisma";
import { matchAllPrograms, saveMatchResults } from "@/lib/matcher";
import { revalidatePath } from "next/cache";

export async function runMatch(_formData: FormData) {
  const profile = await prisma.studentProfile.findFirst();
  if (!profile) {
    return { success: false, message: "请先填写学生档案" };
  }

  try {
    const results = await matchAllPrograms(profile);
    await saveMatchResults(profile.id, results);

    const totalCount = results.reach.length + results.match.length + results.safety.length;

    revalidatePath("/match");
    revalidatePath("/applications");
    revalidatePath("/");

    return { success: true, message: `匹配完成，共 ${totalCount} 个推荐项目` };
  } catch (e) {
    return {
      success: false,
      message: e instanceof Error ? e.message : "匹配失败，请稍后重试",
    };
  }
}
