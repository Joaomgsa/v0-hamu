-- CreateEnum
CREATE TYPE "EntityType" AS ENUM ('CPF', 'OAB');

-- CreateEnum
CREATE TYPE "EntityStatus" AS ENUM ('PENDING_FIRST_QUERY', 'ACTIVE', 'PAUSED', 'QUERY_FAILED');

-- CreateEnum
CREATE TYPE "QueryStatus" AS ENUM ('SUCCESS', 'FAILURE', 'IN_PROGRESS');

-- CreateEnum
CREATE TYPE "AlertType" AS ENUM ('NEW_PROCESS', 'NEW_MOVEMENT');

-- CreateEnum
CREATE TYPE "JobType" AS ENUM ('SCHEDULED', 'MANUAL');

-- CreateEnum
CREATE TYPE "JobStatus" AS ENUM ('PENDING', 'RUNNING', 'DONE', 'FAILED');

-- CreateTable
CREATE TABLE "MonitoredEntity" (
    "id" TEXT NOT NULL,
    "accountId" TEXT NOT NULL,
    "type" "EntityType" NOT NULL,
    "identifier" TEXT NOT NULL,
    "identifierHash" TEXT NOT NULL DEFAULT '',
    "label" TEXT,
    "status" "EntityStatus" NOT NULL DEFAULT 'PENDING_FIRST_QUERY',
    "createdBy" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MonitoredEntity_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "QueryHistory" (
    "id" TEXT NOT NULL,
    "entityId" TEXT NOT NULL,
    "executedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "status" "QueryStatus" NOT NULL,
    "retriesCount" INTEGER NOT NULL DEFAULT 0,
    "processesFound" INTEGER NOT NULL DEFAULT 0,
    "movementsFound" INTEGER NOT NULL DEFAULT 0,
    "errorMessage" TEXT,

    CONSTRAINT "QueryHistory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MonitoringAlert" (
    "id" TEXT NOT NULL,
    "entityId" TEXT NOT NULL,
    "type" "AlertType" NOT NULL,
    "cnjNumber" TEXT NOT NULL,
    "tribunal" TEXT,
    "vara" TEXT,
    "distributionDate" TIMESTAMP(3),
    "movementDate" TIMESTAMP(3),
    "movementType" TEXT,
    "movementContent" TEXT,
    "linkedProcessId" TEXT,
    "readAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MonitoringAlert_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "KnownProcess" (
    "id" TEXT NOT NULL,
    "entityId" TEXT NOT NULL,
    "cnjNumber" TEXT NOT NULL,
    "firstSeenAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "KnownProcess_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "KnownMovement" (
    "id" TEXT NOT NULL,
    "knownProcessId" TEXT NOT NULL,
    "movementHash" TEXT NOT NULL,
    "seenAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "KnownMovement_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MonitoringJob" (
    "id" TEXT NOT NULL,
    "entityId" TEXT NOT NULL,
    "type" "JobType" NOT NULL DEFAULT 'SCHEDULED',
    "priority" INTEGER NOT NULL DEFAULT 0,
    "status" "JobStatus" NOT NULL DEFAULT 'PENDING',
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "scheduledAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "startedAt" TIMESTAMP(3),
    "finishedAt" TIMESTAMP(3),
    "error" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MonitoringJob_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CourtCase" (
    "id" TEXT NOT NULL,
    "accountId" TEXT NOT NULL,
    "cnjNumber" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'EM_ANDAMENTO',
    "tribunal" TEXT,
    "vara" TEXT,
    "subject" TEXT,
    "claimantName" TEXT,
    "defendantName" TEXT,
    "estimatedValue" DECIMAL(65,30),
    "distributionDate" TIMESTAMP(3),
    "nextDeadline" TIMESTAMP(3),
    "responsibleId" TEXT,
    "notes" TEXT,
    "createdBy" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CourtCase_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProcessMovement" (
    "id" TEXT NOT NULL,
    "processId" TEXT NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "type" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "createdBy" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ProcessMovement_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProcessDocument" (
    "id" TEXT NOT NULL,
    "processId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "uploadedBy" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ProcessDocument_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "MonitoredEntity_accountId_status_idx" ON "MonitoredEntity"("accountId", "status");

-- CreateIndex
CREATE INDEX "MonitoredEntity_accountId_identifierHash_idx" ON "MonitoredEntity"("accountId", "identifierHash");

-- CreateIndex
CREATE UNIQUE INDEX "MonitoredEntity_accountId_identifier_key" ON "MonitoredEntity"("accountId", "identifier");

-- CreateIndex
CREATE INDEX "QueryHistory_entityId_executedAt_idx" ON "QueryHistory"("entityId", "executedAt");

-- CreateIndex
CREATE INDEX "MonitoringAlert_entityId_readAt_idx" ON "MonitoringAlert"("entityId", "readAt");

-- CreateIndex
CREATE INDEX "MonitoringAlert_entityId_type_idx" ON "MonitoringAlert"("entityId", "type");

-- CreateIndex
CREATE UNIQUE INDEX "KnownProcess_entityId_cnjNumber_key" ON "KnownProcess"("entityId", "cnjNumber");

-- CreateIndex
CREATE UNIQUE INDEX "KnownMovement_knownProcessId_movementHash_key" ON "KnownMovement"("knownProcessId", "movementHash");

-- CreateIndex
CREATE INDEX "MonitoringJob_status_priority_scheduledAt_idx" ON "MonitoringJob"("status", "priority", "scheduledAt");

-- CreateIndex
CREATE INDEX "CourtCase_accountId_status_idx" ON "CourtCase"("accountId", "status");

-- CreateIndex
CREATE INDEX "CourtCase_accountId_type_idx" ON "CourtCase"("accountId", "type");

-- CreateIndex
CREATE UNIQUE INDEX "CourtCase_accountId_cnjNumber_key" ON "CourtCase"("accountId", "cnjNumber");

-- CreateIndex
CREATE INDEX "ProcessMovement_processId_date_idx" ON "ProcessMovement"("processId", "date");

-- AddForeignKey
ALTER TABLE "QueryHistory" ADD CONSTRAINT "QueryHistory_entityId_fkey" FOREIGN KEY ("entityId") REFERENCES "MonitoredEntity"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MonitoringAlert" ADD CONSTRAINT "MonitoringAlert_entityId_fkey" FOREIGN KEY ("entityId") REFERENCES "MonitoredEntity"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "KnownProcess" ADD CONSTRAINT "KnownProcess_entityId_fkey" FOREIGN KEY ("entityId") REFERENCES "MonitoredEntity"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "KnownMovement" ADD CONSTRAINT "KnownMovement_knownProcessId_fkey" FOREIGN KEY ("knownProcessId") REFERENCES "KnownProcess"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MonitoringJob" ADD CONSTRAINT "MonitoringJob_entityId_fkey" FOREIGN KEY ("entityId") REFERENCES "MonitoredEntity"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProcessMovement" ADD CONSTRAINT "ProcessMovement_processId_fkey" FOREIGN KEY ("processId") REFERENCES "CourtCase"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProcessDocument" ADD CONSTRAINT "ProcessDocument_processId_fkey" FOREIGN KEY ("processId") REFERENCES "CourtCase"("id") ON DELETE CASCADE ON UPDATE CASCADE;
