import { AgentManifest } from '../schemas/agent-manifest';
import Docker from 'dockerode';

/**
 * Service responsible for bridging the Orchestrator to the isolated OpenClaw Engine.
 * Handles physical Docker container spawning and isolated environment bindings.
 */
export class OpenClawService {
  private docker: Docker;

  constructor() {
    this.docker = new Docker(); // Connects to the local physical Docker socket securely
  }

  /**
   * Provisions a raw sandboxed OpenClaw environment for a specific tenant.
   * @param manifest The strictly validated configuration from the Builder UI
   * @returns The generated physical Container ID 
   */
  public async provisionSandbox(manifest: AgentManifest): Promise<string> {
    const slug = manifest.businessDetails.domainSlug;
    console.log(`[OpenClaw Fleet] Initiating physical Docker isolation sequence for tenant: ${slug}`);
    
    try {
      // 1. Define the unique sandbox identity mathematically tied to the business request
      const containerName = `oc-sandbox-${slug}-${Date.now()}`;

      // 2. Instruct the Host Daemon to build the physical process matrix 
      // Ensure 'python:3.10-slim' or your proprietary OpenClaw image is pulled on the host machine.
      const container = await this.docker.createContainer({
        Image: 'python:3.10-slim', 
        name: containerName,
        Cmd: ['tail', '-f', '/dev/null'], // Keeps the Python sandbox persistently alive in the background
        HostConfig: {
          AutoRemove: true, // Scale-To-Zero economics: completely destroy the container state upon docker stop
          Memory: 256 * 1024 * 1024, // 256MB Hard memory ceiling constraint to prevent End-User compute drain
        }
      });

      // 3. Boot the environment into the Host background
      await container.start();
      console.log(`[OpenClaw Fleet] Sandbox provisioned successfully on Host Daemon. Container ID: ${container.id}`);
      
      // Return the physical Docker Container ID to be stored permanently in PostgreSQL
      return container.id; 
      
    } catch (err: any) {
      console.error("[OpenClaw Fleet] Fatal Daemon Error:", err);
      throw new Error(`Failed to provision physical OpenClaw Sandbox. Ensure Docker Engine is running: ${err.message}`);
    }
  }
}
