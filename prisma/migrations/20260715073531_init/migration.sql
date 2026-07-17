-- CreateTable
CREATE TABLE "schools" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "code" TEXT NOT NULL,
    "nameEn" TEXT NOT NULL,
    "nameZh" TEXT NOT NULL,
    "shortName" TEXT NOT NULL,
    "logoUrl" TEXT,
    "officialUrl" TEXT NOT NULL,
    "admissionUrl" TEXT,
    "ranking" INTEGER,
    "description" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "programs" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "schoolId" TEXT NOT NULL,
    "code" TEXT,
    "titleEn" TEXT NOT NULL,
    "titleZh" TEXT,
    "degreeType" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "duration" TEXT,
    "durationMonths" INTEGER,
    "tuitionFee" TEXT,
    "tuitionFeeHkd" INTEGER,
    "currency" TEXT DEFAULT 'HKD',
    "requirements" TEXT,
    "gpaRequirement" TEXT,
    "ieltsMin" REAL,
    "ieltsSubMin" REAL,
    "toeflMin" INTEGER,
    "greRequired" BOOLEAN DEFAULT false,
    "gmatRequired" BOOLEAN DEFAULT false,
    "workExpRequired" BOOLEAN DEFAULT false,
    "workExpYears" INTEGER,
    "intakeTerm" TEXT,
    "deadlineMain" DATETIME,
    "deadlineRound2" DATETIME,
    "deadlineRound3" DATETIME,
    "deadlineNotes" TEXT,
    "applicationUrl" TEXT,
    "programUrl" TEXT,
    "capacity" TEXT,
    "tags" TEXT,
    "difficulty" REAL NOT NULL DEFAULT 1.0,
    "sourceUrl" TEXT,
    "sourceUpdatedAt" DATETIME,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "programs_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES "schools" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "student_profiles" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "undergradSchool" TEXT NOT NULL,
    "undergradTier" TEXT NOT NULL,
    "undergradCountry" TEXT,
    "undergradMajor" TEXT NOT NULL,
    "undergradDegree" TEXT,
    "undergradGpa" REAL,
    "undergradGpaScale" REAL DEFAULT 4.0,
    "undergradGpaPercent" REAL,
    "undergradRank" TEXT,
    "ieltsOverall" REAL,
    "ieltsSub" TEXT,
    "toeflTotal" INTEGER,
    "greScore" INTEGER,
    "gmatScore" INTEGER,
    "internships" TEXT,
    "research" TEXT,
    "projects" TEXT,
    "workExperience" TEXT,
    "awards" TEXT,
    "targetMajors" TEXT,
    "targetDegree" TEXT DEFAULT '硕士',
    "targetSchools" TEXT,
    "budgetHkd" INTEGER,
    "intakeTerm" TEXT,
    "otherNotes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "applications" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "programId" TEXT NOT NULL,
    "profileId" TEXT NOT NULL,
    "tier" TEXT NOT NULL,
    "matchScore" REAL,
    "matchDetail" TEXT,
    "status" TEXT NOT NULL DEFAULT 'planning',
    "deadline" DATETIME,
    "submittedAt" DATETIME,
    "result" TEXT,
    "resultDate" DATETIME,
    "materials" TEXT,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "applications_programId_fkey" FOREIGN KEY ("programId") REFERENCES "programs" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "applications_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "student_profiles" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "essays" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "applicationId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "title" TEXT,
    "promptText" TEXT,
    "wordLimit" INTEGER,
    "content" TEXT NOT NULL,
    "wordCount" INTEGER,
    "version" INTEGER NOT NULL DEFAULT 1,
    "status" TEXT NOT NULL DEFAULT 'draft',
    "provider" TEXT,
    "model" TEXT,
    "promptTokens" INTEGER,
    "completionTokens" INTEGER,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "essays_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "applications" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "scraper_logs" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "schoolCode" TEXT NOT NULL,
    "runId" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "total" INTEGER NOT NULL DEFAULT 0,
    "inserted" INTEGER NOT NULL DEFAULT 0,
    "updated" INTEGER NOT NULL DEFAULT 0,
    "errors" TEXT,
    "startedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "finishedAt" DATETIME
);

-- CreateIndex
CREATE UNIQUE INDEX "schools_code_key" ON "schools"("code");

-- CreateIndex
CREATE INDEX "programs_schoolId_idx" ON "programs"("schoolId");

-- CreateIndex
CREATE INDEX "programs_category_idx" ON "programs"("category");

-- CreateIndex
CREATE INDEX "programs_degreeType_idx" ON "programs"("degreeType");

-- CreateIndex
CREATE INDEX "applications_profileId_idx" ON "applications"("profileId");

-- CreateIndex
CREATE INDEX "applications_programId_idx" ON "applications"("programId");

-- CreateIndex
CREATE INDEX "applications_status_idx" ON "applications"("status");

-- CreateIndex
CREATE INDEX "essays_applicationId_idx" ON "essays"("applicationId");
