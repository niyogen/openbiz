import { z } from 'zod';

/**
 * Strict Zod Schema mapped exactly to our Stage 3 API Contracts.
 * Prevents malicious or malformed business creation payloads from reaching the Postgres DB.
 */
export const AgentManifestSchema = z.object({
  businessDetails: z.object({
    businessName: z.string().min(2, "Business name must be at least 2 characters"),
    domainSlug: z.string().regex(/^[a-z0-9-]+$/, "Domain must be kebab-case (e.g., my-hotel-qa)").max(63, "Domain slug cannot exceed 63 characters"),
    targetIndustry: z.string(),
  }),
  agentPersona: z.object({
    agentName: z.string().default("Assistant"),
    systemPrompt: z.string().min(10, "System prompt must be descriptive enough for the ReAct loop to function"),
  }),
  knowledgeBase: z.object({
    s3Uris: z.array(z.string().url()).optional().default([]),
  }),
  plugins: z.object({
    webSearchEnabled: z.boolean().default(false),
    smsAlertsEnabled: z.boolean().default(false),
    endUserAuthRequired: z.boolean().default(false),
  }),
  billing: z.object({
    llmApiKey: z.string().min(10, "Valid API key is required to bypass NiyoGen token costs (BYOK model)"),
  }),
});

// Infer the strict TypeScript interface from the Zod runtime schema
export type AgentManifest = z.infer<typeof AgentManifestSchema>;
