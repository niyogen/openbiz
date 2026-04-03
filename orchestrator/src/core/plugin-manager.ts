export interface PluginContext {
  [key: string]: any;
}

export interface Plugin {
  id: string;
  name: string;
  /**
   * Execution priority. Lower numbers run earlier in the middleware pipeline.
   */
  priority: number;
  /**
   * The mutation function. Takes a context, performs logic, and returns the modified context.
   */
  execute: (context: PluginContext) => Promise<PluginContext>;
}

export class PluginManager {
  private plugins: Plugin[] = [];

  /**
   * Registers a plugin into the orchestrator pipeline.
   * Maintains strict sorting by priority.
   */
  public register(plugin: Plugin): void {
    this.plugins.push(plugin);
    this.plugins.sort((a, b) => a.priority - b.priority);
  }

  /**
   * Retrieves the currently registered plugins.
   */
  public getPlugins(): Plugin[] {
    return this.plugins;
  }

  /**
   * Executes the pipeline sequentially.
   * @param initialContext The starting payload (e.g., from the Express Request)
   * @returns The fully mutated payload after all plugins have run
   */
  public async runPipeline(initialContext: PluginContext): Promise<PluginContext> {
    let currentContext = structuredClone(initialContext);
    
    for (const plugin of this.plugins) {
      try {
        currentContext = await plugin.execute(currentContext);
      } catch (error) {
        console.error(`[PluginManager] Error executing plugin ${plugin.id}:`, error);
        // Fail-safe logic: Throw to ensure predictable failures in the Orchestrator for the MVP.
        throw error;
      }
    }

    return currentContext;
  }
}
