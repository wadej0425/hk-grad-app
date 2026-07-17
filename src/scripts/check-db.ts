import prisma from "../lib/prisma";

async function main() {
  const count = await prisma.program.count();
  console.log("总项目数:", count);
  const schools = await prisma.school.findMany();
  for (const s of schools) {
    const pc = await prisma.program.count({ where: { schoolId: s.id } });
    console.log(`  ${s.shortName}: ${pc}`);
  }
  process.exit(0);
}

main();
