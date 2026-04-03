import { test, expect } from '@playwright/test';

test('End-to-End Build UI - Provision Agent Workflow', async ({ page }) => {
  // 1. Intercept the Backend REST API to mock out the physical Docker/PostgreSQL connection locally
  // (Remove this page.route block to test the true Orchestrator E2E functionality)
  await page.route('http://localhost:8080/api/v1/tenants/provision', async route => {
    const json = { 
      status: 'success',
      tenantId: 'acme-corp',
      openClawInstanceId: 'oc-inst-1234',
      previewUrl: 'http://localhost:3000/preview',
      masterTemplateUri: '/local-path/tenants/acme-corp'
    };
    await route.fulfill({ status: 201, json });
  });

  console.log("[Playwright Spec] External Mock Interceptor Online. Booting Local DOM UI...");

  // 2. Load the Next.js React Flow
  await page.goto('/');

  // 3. Single-Page Business Identity & Rules
  await page.getByPlaceholder('e.g. Acme Support').fill('Acme Corp');
  await page.getByPlaceholder(/You are a strict QA inspector/i).fill('You are the AI agent for Acme Corp. Answer all questions regarding Acme products professionally.');

  // 4. Target the Publish execution block
  await page.getByRole('button', { name: /Publish Agent to Live URL/i }).click();

  // 5. Assert the DOM transitions to the React Success render sequence natively
  await expect(page.getByRole('button', { name: /Deployed Successfully/i })).toBeVisible({ timeout: 5000 });
});
