import { Extractor } from './extractor';
import path from 'path';

class ArkJSWebpackPlugin {
  private hasRun = false;

  apply(compiler: any) {
    // Run once on startup
    compiler.hooks.beforeCompile.tapPromise('ArkJSWebpackPlugin', async () => {
      // In watch mode, we might want to run again.
      // But let's avoid infinite loops.
      // For now, let's run every time but Extractor can be smart.
      console.log('[ArkJS] Scanning for actions...');
      const extractor = new Extractor({
        rootRequest: compiler.context
      });
      await extractor.scan();
    });
  }
}

export function arkjsNext(nextConfig: any = {}) {
  return {
    ...nextConfig,
    webpack(config: any, options: any) {
      config.plugins.push(new ArkJSWebpackPlugin());

      if (typeof nextConfig.webpack === 'function') {
        return nextConfig.webpack(config, options);
      }
      return config;
    }
  };
}
