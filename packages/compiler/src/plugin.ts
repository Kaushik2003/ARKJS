import { Extractor } from './extractor';
import path from 'path';

/**
 * Webpack Plugin for ArkJS.
 * This hooks into the build process (Next.js/Webpack) to scan for actions and generate the manifest.
 */
class ArkJSWebpackPlugin {
  private extractor: Extractor | null = null;
  private isFirstRun = true;

  apply(compiler: any) {
    this.extractor = new Extractor({
      rootRequest: compiler.context
    });

    // Watch Mode (Dev Server)
    compiler.hooks.watchRun.tapPromise('ArkJSWebpackPlugin', async (comp: any) => {
      if (this.isFirstRun) {
        this.isFirstRun = false;
        console.log('[ArkJS] Initial scan (Watch Mode)...');
        await this.extractor?.scan();
      } else {
        const changedFiles = comp.modifiedFiles ? Array.from(comp.modifiedFiles) : [];
        if (changedFiles.length > 0) {
            // Only re-scan TypeScript files
            const tsFiles = changedFiles.filter((f: any) => f.endsWith('.ts') || f.endsWith('.tsx'));
            if (tsFiles.length > 0) {
                // console.log(`[ArkJS] Incremental scan for ${tsFiles.length} files...`);
                await this.extractor?.incrementalScan(tsFiles as string[]);
            }
        }
      }
    });

    // Production Build Mode
    // 'run' hook is executed before compilation starts
    compiler.hooks.run.tapPromise('ArkJSWebpackPlugin', async () => {
      console.log('[ArkJS] Full scan (Build Mode)...');
      await this.extractor?.scan();
    });
  }
}

/**
 * Next.js configuration wrapper.
 * Inject this into your next.config.mjs to enable ArkJS.
 *
 * @example
 * ```js
 * import { arkjsNext } from '@arkjs/compiler';
 * export default arkjsNext(nextConfig);
 * ```
 */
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
