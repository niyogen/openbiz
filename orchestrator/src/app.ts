import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import { PrismaClient } from '@prisma/client';
import { AgentManifestSchema } from './schemas/agent-manifest';
import { PluginManager } from './core/plugin-manager';
import { OpenClawService } from './services/openclaw.service';
import { DeployService } from './services/deploy.service';

import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';

const app = express();

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter }); // Stage 6/7: The Production Database Client

app.use(cors());
app.use(express.json());

// Stage 6 Security: Rate Limiting to protect the engine from DDoS/Spam bot attacks
const provisionLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, 
  max: 5, 
  message: { error: 'Too many OpenClaw sandbox instances requested from this IP, please try again after 15 minutes. NiyoGen Anti-DDoS.' },
  standardHeaders: true,
  legacyHeaders: false,
});

const pluginManager = new PluginManager();
const openClawService = new OpenClawService();
const deployService = new DeployService();

app.get('/api/health', (req: Request, res: Response) => {
  res.status(200).json({ status: 'healthy', timestamp: new Date().toISOString() });
});

/**
 * Core Route: Provision Tenant
 * Protected by provisionLimiter. Executes strict Zod validation, clones Next.js, and saves to Postgres.
 */
app.post('/api/v1/tenants/provision', provisionLimiter, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const manifest = AgentManifestSchema.parse(req.body);
    const processedContext = await pluginManager.runPipeline({ ...manifest });
    const openClawInstanceId = await openClawService.provisionSandbox(manifest);
    // Stage 6: Database Persistence Layer (ATOMIC FIX: Execute DB Insert BEFORE Deployment)
    // 1. Stubbing an admin user to satisfy strict multi-tenant foreign key rules
    const adminUser = await prisma.platformUser.upsert({
      where: { email: 'admin@niyogen.local' },
      update: {},
      create: { email: 'admin@niyogen.local' }
    });

    // 2. Insert the actual Business rules permanently into PostgreSQL
    await prisma.tenantBusiness.create({
      data: {
        builderId: adminUser.id,
        businessName: manifest.businessDetails.businessName,
        domainSlug: manifest.businessDetails.domainSlug,
        agents: {
          create: [{
            name: "Default Provisioned Agent",
            systemPrompt: manifest.agentPersona.systemPrompt,
            openclawId: openClawInstanceId
          }]
        }
      }
    });

    // 3. Physically provision the Edge application (Waits until DB confirms uniqueness)
    const localRoutePath = await deployService.cloneAndConfigure(manifest, openClawInstanceId);

    res.status(201).json({
      status: 'success',
      tenantId: manifest.businessDetails.domainSlug,
      openClawInstanceId,
      previewUrl: `http://localhost:3000/preview?instance=${openClawInstanceId}`,
      masterTemplateUri: localRoutePath
    });
  } catch (error: any) {
    if (error.name === 'ZodError') {
      res.status(400).json({ error: 'Invalid Structure', details: error.errors });
      return;
    }
    // Prisma UNIQUE constraint violation block
    if (error.code === 'P2002') {
      res.status(409).json({ error: 'Conflict. Domain slug already exists in platform database.' });
      return;
    }
    next(error);
  }
});

app.use((req: Request, res: Response, next: NextFunction) => {
  res.status(404).json({ error: 'Route not found' });
});

app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.error(`[Fatal Server Boundary Error]:`, err.stack || err.message);
  res.status(500).json({ error: 'Internal Server Error', code: 'NIYOGEN_CORE_500' });
});

export default app;
// [NiyoGen TDAI Heartbeat] Triggering Nodemon memory compilation rebuild.
