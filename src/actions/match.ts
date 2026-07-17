"use server";

import prisma from "@/lib/prisma";
import { matchAllPrograms, saveMatchResults } from "@/lib/matcher";
import { revalidatePath } from "next/cache";

export async function runMatch() {
  const profile = await prisma.studentProfile.findFirst();
  if (!profile) return;

  const results = await matchAllPrograms(profile);
  await saveMatchResults(profile.id, results);

  revalidatePath("/match");
  revalidatePath("/applications");
  revalidatePath("/");
}
