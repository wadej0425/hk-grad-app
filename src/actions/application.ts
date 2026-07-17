"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function updateApplicationStatus(formData: FormData) {
  const id = formData.get("id") as string;
  const status = formData.get("status") as string;

  if (!id || !status) {
    return { success: false, message: "缺少必要参数" };
  }

  try {
    await prisma.application.update({
      where: { id },
      data: { status },
    });

    revalidatePath("/applications");
    revalidatePath("/");
    return { success: true, message: "状态已更新" };
  } catch (e) {
    return {
      success: false,
      message: e instanceof Error ? e.message : "更新失败",
    };
  }
}
