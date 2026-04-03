import fs from 'fs/promises';
import path from 'path';
import { AgentManifest } from '../schemas/agent-manifest';

export class DeployService {
  /**
   * Translates the Orchestrator payload into a physical deployment.
   * V2: Pushes directly to the Vercel Edge Network.
   * V1 Fallback: Clones locally to the /tenants directory.
   */
  public async cloneAndConfigure(manifest: AgentManifest, openClawId: string): Promise<string> {
    const vercelToken = process.env.VERCEL_API_TOKEN;
    const githubTemplateConfig = process.env.VERCEL_GITHUB_TEMPLATE_REPO; // e.g., "Antigravity/niyogen-master-template"

    const tenantSlug = manifest.businessDetails.domainSlug;
    const systemPromptHash = Buffer.from(manifest.agentPersona.systemPrompt).toString('base64');
    const tenantNameStr = manifest.businessDetails.businessName;

    // V2 Horizon: Cloud Automation via Vercel Deployments API
    if (vercelToken && githubTemplateConfig) {
      console.log(`[Deploy Service] Executing Vercel Cloud Edge transfer for ${tenantSlug}...`);
      
      try {
        const vercelResponse = await fetch('https://api.vercel.com/v9/projects', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${vercelToken}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            name: tenantSlug.substring(0, 50).replace(/[^a-z0-9-]/g, '-'),
            environmentVariables: [
              { key: "NEXT_PUBLIC_TENANT_NAME", value: tenantNameStr, type: "encrypted", target: ["production", "preview"] },
              { key: "SYSTEM_PROMPT_HASH", value: systemPromptHash, type: "encrypted", target: ["production", "preview"] }
            ],
            framework: "nextjs",
            gitRepository: {
              repo: githubTemplateConfig,
              type: "github"
            }
          })
        });

        if (!vercelResponse.ok) {
          const vErr = await vercelResponse.json();
          console.error("[Deploy Service] Vercel Cloud Pipeline Error:", vErr);
          throw new Error("Vercel Cloud Integration Failure");
        }

        const projectData = await vercelResponse.json();
        const liveUrl = `https://${projectData.name}.vercel.app`;
        
        console.log(`[Deploy Service] Successfully deployed to the Edge: ${liveUrl}`);
        return liveUrl;

      } catch (err) {
        console.error("Vercel Cloud execution failed, reverting to localized disk cloning...", err);
      }
    }

    // V1 Fallback: Localized Hard-Drive Cloning
    console.log(`[Deploy Service] Executing V1 Local Filesystem Clone for slug: ${tenantSlug}...`);
    
    const projectRoot = path.resolve(__dirname, '../../../');
    const templateDir = path.join(projectRoot, 'master-template');
    const tenantDir = path.join(projectRoot, `tenants/${tenantSlug}-${Date.now()}`);

    try {
      await fs.cp(templateDir, tenantDir, { recursive: true });

      const envVars = `
NEXT_PUBLIC_TENANT_NAME="${tenantNameStr}"
NEXT_PUBLIC_OPENCLAW_INSTANCE_ID="${openClawId}"
SYSTEM_PROMPT_HASH="${systemPromptHash}"
WEB_SEARCH_ENABLED="${manifest.plugins.webSearchEnabled}"
      `.trim();

      await fs.writeFile(path.join(tenantDir, '.env.local'), envVars);

      return `/local-path/tenants/${tenantSlug}`;
    } catch (error) {
      console.error("[Deploy Service] Fatal Local Cloning Error:", error);
      throw new Error("Failed to clone and configure isolated tenant directory on hard drive");
    }
  }
}
