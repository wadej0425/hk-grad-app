import "dotenv/config";
import { createClient } from "@libsql/client";

async function main() {
  const url = process.env.DATABASE_URL ?? "file:./prisma/dev.db";
  console.log("URL being used:", JSON.stringify(url));
  console.log("typeof url:", typeof url);
  const client = createClient({ url });
  const result = await client.execute("SELECT name FROM sqlite_master WHERE type='table'");
  console.log("✅ libsql 连接成功！表:", result.rows);
}

main().then(() => process.exit(0)).catch((e) => { console.error("❌", e); process.exit(1); });
