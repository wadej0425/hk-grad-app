import "dotenv/config";
import prisma from "../lib/prisma";

async function main() {
  const count = await prisma.school.count();
  console.log("✅ PrismaClient 连接成功！School 表记录数:", count);
}

main().then(() => process.exit(0)).catch((e) => { console.error("❌", e); process.exit(1); });
