-- CreateTable
CREATE TABLE "MonitoredEntity" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "accountId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "identifier" TEXT NOT NULL,
    "label" TEXT,
    "status" TEXT NOT NULL DEFAULT 'PENDING_FIRST_QUERY',
    "createdBy" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "QueryHistory" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "entityId" TEXT NOT NULL,
    "executedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "status" TEXT NOT NULL,
    "retriesCount" INTEGER NOT NULL DEFAULT 0,
    "processesFound" INTEGER NOT NULL DEFAULT 0,
    "movementsFound" INTEGER NOT NULL DEFAULT 0,
    "errorMessage" TEXT,
    CONSTRAINT "QueryHistory_entityId_fkey" FOREIGN KEY ("entityId") REFERENCES "MonitoredEntity" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "MonitoringAlert" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "entityId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "cnjNumber" TEXT NOT NULL,
    "tribunal" TEXT,
    "vara" TEXT,
    "distributionDate" DATETIME,
    "movementDate" DATETIME,
    "movementType" TEXT,
    "movementContent" TEXT,
    "linkedProcessId" TEXT,
    "readAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "MonitoringAlert_entityId_fkey" FOREIGN KEY ("entityId") REFERENCES "MonitoredEntity" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "KnownProcess" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "entityId" TEXT NOT NULL,
    "cnjNumber" TEXT NOT NULL,
    "firstSeenAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "KnownProcess_entityId_fkey" FOREIGN KEY ("entityId") REFERENCES "MonitoredEntity" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "KnownMovement" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "knownProcessId" TEXT NOT NULL,
    "movementHash" TEXT NOT NULL,
    "seenAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "KnownMovement_knownProcessId_fkey" FOREIGN KEY ("knownProcessId") REFERENCES "KnownProcess" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "MonitoringJob" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "entityId" TEXT NOT NULL,
    "type" TEXT NOT NULL DEFAULT 'SCHEDULED',
    "priority" INTEGER NOT NULL DEFAULT 0,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "scheduledAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "startedAt" DATETIME,
    "finishedAt" DATETIME,
    "error" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "MonitoringJob_entityId_fkey" FOREIGN KEY ("entityId") REFERENCES "MonitoredEntity" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "MonitoredEntity_accountId_status_idx" ON "MonitoredEntity"("accountId", "status");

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
