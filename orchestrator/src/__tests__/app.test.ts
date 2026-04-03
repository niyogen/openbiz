import request from 'supertest';
import app from '../app';

// 1. Mock External Services
jest.mock('../services/openclaw.service', () => {
  return {
    OpenClawService: jest.fn().mockImplementation(() => {
      return { provisionSandbox: jest.fn().mockResolvedValue('mock-oc-instance-123') };
    })
  };
});

jest.mock('../services/deploy.service', () => {
  return {
    DeployService: jest.fn().mockImplementation(() => {
      return { cloneAndConfigure: jest.fn().mockResolvedValue('mock-tenant-file-route') };
    })
  };
});

// 2. Mock Prisma Database ORM
jest.mock('@prisma/client', () => {
  return {
    PrismaClient: jest.fn().mockImplementation(() => {
      return {
        platformUser: { upsert: jest.fn().mockResolvedValue({ id: 'mock-admin' }) },
        tenantBusiness: { create: jest.fn().mockResolvedValue({ id: 'mock-tenant-biz' }) }
      };
    })
  };
});

describe('Core Orchestrator Routing Foundation', () => {
  it('should return 200 OK on the /api/health endpoint', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('healthy');
  });

  it('should reject invalid Builder payloads at /provision via Zod', async () => {
    // Missing required deeply nested schema components
    const invalidPayload = { businessName: "A" }; 
    const res = await request(app).post('/api/v1/tenants/provision').send(invalidPayload);
    
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Invalid Structure');
  });
});
