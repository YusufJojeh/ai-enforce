CREATE TYPE "PolicyStatus" AS ENUM ('active', 'archived');
CREATE TYPE "DecisionEffect" AS ENUM ('allow', 'review', 'block');
CREATE TYPE "DecisionState" AS ENUM ('pending', 'allowed', 'under_review', 'blocked', 'appealed', 'overridden');
CREATE TYPE "AppealStatus" AS ENUM ('open', 'accepted', 'rejected');

CREATE TABLE "Policy" (
  "id" UUID NOT NULL,
  "version" INTEGER NOT NULL,
  "name" TEXT NOT NULL,
  "status" "PolicyStatus" NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Policy_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Rule" (
  "id" UUID NOT NULL,
  "policyId" UUID NOT NULL,
  "code" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "priority" INTEGER NOT NULL,
  "condition" JSONB NOT NULL,
  "effect" "DecisionEffect" NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Rule_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Decision" (
  "id" UUID NOT NULL,
  "subjectId" TEXT NOT NULL,
  "riskScore" INTEGER NOT NULL,
  "signals" JSONB,
  "policyVersion" INTEGER NOT NULL,
  "result" "DecisionEffect" NOT NULL,
  "state" "DecisionState" NOT NULL DEFAULT 'pending',
  "matchedRules" JSONB NOT NULL,
  "explanation" JSONB NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Decision_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "DecisionTransition" (
  "id" UUID NOT NULL,
  "decisionId" UUID NOT NULL,
  "fromState" TEXT,
  "toState" TEXT NOT NULL,
  "reason" TEXT NOT NULL,
  "actor" TEXT NOT NULL DEFAULT 'system',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "DecisionTransition_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "AuditLog" (
  "id" UUID NOT NULL,
  "entityType" TEXT NOT NULL,
  "entityId" TEXT NOT NULL,
  "action" TEXT NOT NULL,
  "actor" TEXT NOT NULL DEFAULT 'system',
  "metadata" JSONB,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "decisionId" UUID,
  CONSTRAINT "AuditLog_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Appeal" (
  "id" UUID NOT NULL,
  "decisionId" UUID NOT NULL,
  "reason" TEXT NOT NULL,
  "status" "AppealStatus" NOT NULL DEFAULT 'open',
  "createdBy" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Appeal_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Override" (
  "id" UUID NOT NULL,
  "appealId" UUID NOT NULL,
  "decisionId" UUID NOT NULL,
  "newResult" "DecisionEffect" NOT NULL,
  "reason" TEXT NOT NULL,
  "actor" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Override_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "Policy_version_key" ON "Policy"("version");
CREATE INDEX "Policy_status_idx" ON "Policy"("status");
CREATE UNIQUE INDEX "Rule_code_key" ON "Rule"("code");
CREATE INDEX "Rule_policyId_priority_idx" ON "Rule"("policyId", "priority");
CREATE INDEX "Decision_createdAt_idx" ON "Decision"("createdAt");
CREATE INDEX "Decision_subjectId_idx" ON "Decision"("subjectId");
CREATE INDEX "Decision_state_idx" ON "Decision"("state");
CREATE INDEX "DecisionTransition_decisionId_createdAt_idx" ON "DecisionTransition"("decisionId", "createdAt");
CREATE INDEX "AuditLog_createdAt_idx" ON "AuditLog"("createdAt");
CREATE INDEX "AuditLog_entityType_entityId_idx" ON "AuditLog"("entityType", "entityId");
CREATE INDEX "AuditLog_decisionId_idx" ON "AuditLog"("decisionId");
CREATE INDEX "Appeal_decisionId_idx" ON "Appeal"("decisionId");
CREATE INDEX "Appeal_status_idx" ON "Appeal"("status");
CREATE UNIQUE INDEX "Override_appealId_key" ON "Override"("appealId");
CREATE INDEX "Override_decisionId_idx" ON "Override"("decisionId");

ALTER TABLE "Rule" ADD CONSTRAINT "Rule_policyId_fkey" FOREIGN KEY ("policyId") REFERENCES "Policy"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "DecisionTransition" ADD CONSTRAINT "DecisionTransition_decisionId_fkey" FOREIGN KEY ("decisionId") REFERENCES "Decision"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "AuditLog" ADD CONSTRAINT "AuditLog_decisionId_fkey" FOREIGN KEY ("decisionId") REFERENCES "Decision"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Appeal" ADD CONSTRAINT "Appeal_decisionId_fkey" FOREIGN KEY ("decisionId") REFERENCES "Decision"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Override" ADD CONSTRAINT "Override_appealId_fkey" FOREIGN KEY ("appealId") REFERENCES "Appeal"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Override" ADD CONSTRAINT "Override_decisionId_fkey" FOREIGN KEY ("decisionId") REFERENCES "Decision"("id") ON DELETE CASCADE ON UPDATE CASCADE;
