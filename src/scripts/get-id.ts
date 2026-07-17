import "dotenv/config";
import { createClient } from "@libsql/client";

async function main() {
  const c = createClient({ url: process.env.DATABASE_URL! });
  const r = await c.execute("SELECT id FROM schools LIMIT 1");
  const id = r.rows[0].id as string;
  const p = await c.execute("SELECT id FROM programs LIMIT 1");
  const pid = p.rows[0].id as string;
  console.log("SCHOOL_ID=" + id);
  console.log("PROGRAM_ID=" + pid);
  process.exit(0);
}
main().catch(e => { console.error(e); process.exit(1); });
