import { Extractor } from './extractor';
import path from 'path';

/**
 * Webpack Plugin for ArkJS.
 * This hooks into the build process (Next.js/Webpack) to scan for actions and generate the manifest.
 */
class ArkJSWebpackPlugin {
  private hasRun = false;

  apply(compiler: any) {
    // Run once on startup (beforeCompile hook)
    compiler.hooks.beforeCompile.tapPromise('ArkJSWebpackPlugin', async () => {
      // In watch mode, this runs on every change.
      // The Extractor manages file parsing efficiency.
      console.log('[ArkJS] Scanning for actions...');
      const extractor = new Extractor({
        rootRequest: compiler.context
      });
      await extractor.scan();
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
