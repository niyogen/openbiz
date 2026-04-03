import { PluginManager, Plugin } from '../core/plugin-manager';

describe('PluginManager TDAI Requirements', () => {
  let manager: PluginManager;

  beforeEach(() => {
    manager = new PluginManager();
  });

  it('should register plugins and sort them strictly by priority', () => {
    const pluginA: Plugin = { id: 'A', name: 'Plugin A', priority: 10, execute: async (ctx) => ctx };
    const pluginB: Plugin = { id: 'B', name: 'Plugin B', priority: 1, execute: async (ctx) => ctx };
    
    manager.register(pluginA);
    manager.register(pluginB);

    const active = manager.getPlugins();
    // Lower priority number executes first
    expect(active[0].id).toBe('B');
    expect(active[1].id).toBe('A');
  });

  it('should execute the middleware pipeline sequentially, mutating the context payload', async () => {
    const appendX: Plugin = { 
      id: 'append-x', 
      name: 'Append X', 
      priority: 1, 
      execute: async (ctx) => { ctx.data += 'X'; return ctx; }
    };
    const appendY: Plugin = { 
      id: 'append-y', 
      name: 'Append Y', 
      priority: 2, 
      execute: async (ctx) => { ctx.data += 'Y'; return ctx; }
    };

    manager.register(appendX);
    manager.register(appendY);

    const initialContext = { data: 'Start-' };
    const finalContext = await manager.runPipeline(initialContext);

    expect(finalContext.data).toBe('Start-XY');
  });
});
