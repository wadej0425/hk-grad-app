// 把 Prisma schema 迁移到 Turso（libsql:// 远程 SQLite）
import "dotenv/config";
import { createClient } from "@libsql/client";

const DB_URL = process.env.DATABASE_URL;

if (!DB_URL) {
  console.error("DATABASE_URL not set");
  process.exit(1);
}

console.log("Connecting to Turso...");
const client = createClient({ url: DB_URL });

const sql = `
CREATE TABLE IF NOT EXISTS schools (
  id           TEXT PRIMARY KEY NOT NULL,
  code         TEXT UNIQUE NOT NULL,
  nameEn       TEXT NOT NULL,
  nameZh       TEXT NOT NULL,
  shortName    TEXT NOT NULL,
  logoUrl      TEXT,
  officialUrl  TEXT NOT NULL,
  admissionUrl TEXT,
  ranking      INTEGER,
  description  TEXT,
  createdAt    TEXT NOT NULL DEFAULT (datetime('now')),
  updatedAt    TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS programs (
  id              TEXT PRIMARY KEY NOT NULL,
  schoolId        TEXT NOT NULL REFERENCES schools(id),
  code            TEXT,
  titleEn         TEXT NOT NULL,
  titleZh         TEXT,
  degreeType      TEXT NOT NULL,
  category        TEXT NOT NULL,
  duration        TEXT,
  durationMonths  INTEGER,
  tuitionFee      TEXT,
  tuitionFeeHkd   INTEGER,
  currency        TEXT DEFAULT 'HKD',
  requirements    TEXT,
  gpaRequirement  TEXT,
  ieltsMin        REAL,
  ieltsSubMin     REAL,
  toeflMin        INTEGER,
  greRequired     INTEGER DEFAULT 0,
  gmatRequired    INTEGER DEFAULT 0,
  workExpRequired INTEGER DEFAULT 0,
  workExpYears    INTEGER,
  intakeTerm      TEXT,
  deadlineMain    TEXT,
  deadlineRound2  TEXT,
  deadlineRound3  TEXT,
  deadlineNotes   TEXT,
  applicationUrl  TEXT,
  programUrl      TEXT,
  capacity        TEXT,
  tags            TEXT,
  difficulty      REAL DEFAULT 1.0,
  sourceUrl       TEXT,
  sourceUpdatedAt TEXT,
  isActive        INTEGER DEFAULT 1,
  createdAt       TEXT NOT NULL DEFAULT (datetime('now')),
  updatedAt       TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_programs_schoolId ON programs(schoolId);
CREATE INDEX IF NOT EXISTS idx_programs_category ON programs(category);
CREATE INDEX IF NOT EXISTS idx_programs_degreeType ON programs(degreeType);

CREATE TABLE IF NOT EXISTS student_profiles (
  id                  TEXT PRIMARY KEY NOT NULL,
  name                TEXT NOT NULL,
  undergradSchool     TEXT NOT NULL,
  undergradTier       TEXT NOT NULL,
  undergradCountry    TEXT,
  undergradMajor      TEXT NOT NULL,
  undergradDegree     TEXT,
  undergradGpa        REAL,
  undergradGpaScale   REAL DEFAULT 4.0,
  undergradGpaPercent REAL,
  undergradRank       TEXT,
  ieltsOverall        REAL,
  ieltsSub            TEXT,
  toeflTotal          INTEGER,
  greScore            INTEGER,
  gmatScore           INTEGER,
  internships         TEXT,
  research            TEXT,
  projects            TEXT,
  workExperience      TEXT,
  awards              TEXT,
  targetMajors        TEXT,
  targetDegree        TEXT DEFAULT '硕士',
  targetSchools       TEXT,
  budgetHkd           INTEGER,
  intakeTerm          TEXT,
  otherNotes          TEXT,
  createdAt           TEXT NOT NULL DEFAULT (datetime('now')),
  updatedAt           TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS applications (
  id          TEXT PRIMARY KEY NOT NULL,
  programId   TEXT NOT NULL REFERENCES programs(id),
  profileId   TEXT NOT NULL REFERENCES student_profiles(id),
  tier        TEXT NOT NULL,
  matchScore  REAL,
  matchDetail TEXT,
  status      TEXT DEFAULT 'planning',
  deadline    TEXT,
  submittedAt TEXT,
  result      TEXT,
  resultDate  TEXT,
  materials   TEXT,
  notes       TEXT,
  createdAt   TEXT NOT NULL DEFAULT (datetime('now')),
  updatedAt   TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_applications_profileId ON applications(profileId);
CREATE INDEX IF NOT EXISTS idx_applications_programId ON applications(programId);
CREATE INDEX IF NOT EXISTS idx_applications_status ON applications(status);

CREATE TABLE IF NOT EXISTS essays (
  id               TEXT PRIMARY KEY NOT NULL,
  applicationId    TEXT NOT NULL REFERENCES applications(id) ON DELETE CASCADE,
  type             TEXT NOT NULL,
  title            TEXT,
  promptText       TEXT,
  wordLimit        INTEGER,
  content          TEXT NOT NULL,
  wordCount        INTEGER,
  version          INTEGER DEFAULT 1,
  status           TEXT DEFAULT 'draft',
  provider         TEXT,
  model            TEXT,
  promptTokens     INTEGER,
  completionTokens INTEGER,
  createdAt        TEXT NOT NULL DEFAULT (datetime('now')),
  updatedAt        TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_essays_applicationId ON essays(applicationId);

CREATE TABLE IF NOT EXISTS scraper_logs (
  id         TEXT PRIMARY KEY NOT NULL,
  schoolCode TEXT NOT NULL,
  runId      TEXT NOT NULL,
  status     TEXT NOT NULL,
  total      INTEGER DEFAULT 0,
  inserted   INTEGER DEFAULT 0,
  updated    INTEGER DEFAULT 0,
  errors     TEXT,
  startedAt  TEXT NOT NULL DEFAULT (datetime('now')),
  finishedAt TEXT
);
`;

const statements = sql
  .split(";")
  .map((s) => s.trim())
  .filter((s) => s.length > 0);

async function migrate() {
  for (const stmt of statements) {
    try {
      await client.execute(stmt);
      console.log(`✓ ${stmt.split(" ")[0]} ${stmt.split(" ")[1]} ${stmt.split(" ").slice(2, 4).join(" ")}`);
    } catch (err: any) {
      if (err.message?.includes("already exists")) {
        console.log(`  (skip) already exists`);
      } else {
        console.error(`✗ Failed: ${err.message}`);
        throw err;
      }
    }
  }
  console.log("\n✅ All tables created successfully!");
  await client.close();
}

migrate().catch((err) => {
  console.error("Migration failed:", err);
  process.exit(1);
});
