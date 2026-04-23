-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_MonitoredEntity" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "accountId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "identifier" TEXT NOT NULL,
    "identifierHash" TEXT NOT NULL DEFAULT '',
    "label" TEXT,
    "status" TEXT NOT NULL DEFAULT 'PENDING_FIRST_QUERY',
    "createdBy" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_MonitoredEntity" ("accountId", "createdAt", "createdBy", "id", "identifier", "label", "status", "type", "updatedAt") SELECT "accountId", "createdAt", "createdBy", "id", "identifier", "label", "status", "type", "updatedAt" FROM "MonitoredEntity";
DROP TABLE "MonitoredEntity";
ALTER TABLE "new_MonitoredEntity" RENAME TO "MonitoredEntity";
CREATE INDEX "MonitoredEntity_accountId_status_idx" ON "MonitoredEntity"("accountId", "status");
CREATE INDEX "MonitoredEntity_accountId_identifierHash_idx" ON "MonitoredEntity"("accountId", "identifierHash");
CREATE UNIQUE INDEX "MonitoredEntity_accountId_identifier_key" ON "MonitoredEntity"("accountId", "identifier");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
