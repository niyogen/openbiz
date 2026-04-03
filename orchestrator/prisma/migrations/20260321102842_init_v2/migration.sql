-- CreateTable
CREATE TABLE "PlatformUser" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "oauthId" TEXT,
    "recStatus" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PlatformUser_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TenantBusiness" (
    "id" TEXT NOT NULL,
    "builderId" TEXT NOT NULL,
    "businessName" TEXT NOT NULL,
    "domainSlug" TEXT NOT NULL,
    "llmApiKey" TEXT,
    "totalTokensUsed" INTEGER NOT NULL DEFAULT 0,
    "recStatus" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TenantBusiness_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AgentProfile" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "systemPrompt" TEXT NOT NULL,
    "openclawId" TEXT,
    "recStatus" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AgentProfile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "KnowledgeDocument" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "filename" TEXT NOT NULL,
    "s3Uri" TEXT NOT NULL,
    "vectorIndexId" TEXT,
    "recStatus" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "KnowledgeDocument_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PluginConfig" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "pluginName" TEXT NOT NULL,
    "configValues" JSONB NOT NULL,
    "recStatus" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PluginConfig_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EndUserSession" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "sessionToken" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'active',
    "lastTerminalLog" TEXT,
    "endUserIdentifier" TEXT,
    "sentimentScore" DOUBLE PRECISION,
    "recStatus" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "EndUserSession_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "PlatformUser_email_key" ON "PlatformUser"("email");

-- CreateIndex
CREATE UNIQUE INDEX "PlatformUser_oauthId_key" ON "PlatformUser"("oauthId");

-- CreateIndex
CREATE UNIQUE INDEX "TenantBusiness_domainSlug_key" ON "TenantBusiness"("domainSlug");

-- CreateIndex
CREATE INDEX "TenantBusiness_builderId_idx" ON "TenantBusiness"("builderId");

-- CreateIndex
CREATE UNIQUE INDEX "AgentProfile_openclawId_key" ON "AgentProfile"("openclawId");

-- CreateIndex
CREATE INDEX "AgentProfile_tenantId_idx" ON "AgentProfile"("tenantId");

-- CreateIndex
CREATE INDEX "KnowledgeDocument_tenantId_idx" ON "KnowledgeDocument"("tenantId");

-- CreateIndex
CREATE INDEX "PluginConfig_tenantId_idx" ON "PluginConfig"("tenantId");

-- CreateIndex
CREATE UNIQUE INDEX "PluginConfig_tenantId_pluginName_key" ON "PluginConfig"("tenantId", "pluginName");

-- CreateIndex
CREATE UNIQUE INDEX "EndUserSession_sessionToken_key" ON "EndUserSession"("sessionToken");

-- CreateIndex
CREATE INDEX "EndUserSession_tenantId_idx" ON "EndUserSession"("tenantId");

-- AddForeignKey
ALTER TABLE "TenantBusiness" ADD CONSTRAINT "TenantBusiness_builderId_fkey" FOREIGN KEY ("builderId") REFERENCES "PlatformUser"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AgentProfile" ADD CONSTRAINT "AgentProfile_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "TenantBusiness"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "KnowledgeDocument" ADD CONSTRAINT "KnowledgeDocument_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "TenantBusiness"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PluginConfig" ADD CONSTRAINT "PluginConfig_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "TenantBusiness"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EndUserSession" ADD CONSTRAINT "EndUserSession_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "TenantBusiness"("id") ON DELETE CASCADE ON UPDATE CASCADE;
