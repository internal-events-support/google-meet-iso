// Bundles the app with esbuild: the main process, the preloads of the control, Meet and display windows, the control
// UI pages (one per window) and the Meet page's render worker (dist/meet/engine-worker.js, loaded as a blob).
// Each lands where the main process and the preloads look for it, so paths from __dirname still hold.
// node scripts/build.js [--watch]
const esbuild = require('esbuild');
const path = require('path');
const core = require('@neriftafu/app-core/build');

const root = path.join(__dirname, '..');
const watch = process.argv.includes('--watch');
const version = 'v' + require('../package.json').version;
const at = (p) => path.join(root, p);

const common = { ...core.esbuildOptions, bundle: true, sourcemap: true, logLevel: 'warning', define: { __APP_VERSION__: JSON.stringify(version) } };
// The native NDI addon is loaded by path at run time. ws can use two optional native helpers, which it does without.
const node = { ...common, platform: 'node', target: 'node22', format: 'cjs', external: ['electron', 'bufferutil', 'utf-8-validate'] };

const builds = [
  { ...node, entryPoints: [at('src/main/main.ts')], outfile: at('dist/main/main.js') },
  { ...node, entryPoints: [at('src/control/preload.ts')], outfile: at('dist/control/preload.js') },
  { ...node, entryPoints: [at('src/meet/preload.ts')], outfile: at('dist/meet/preload.js') },
  { ...node, entryPoints: [at('src/display/preload.ts')], outfile: at('dist/display/preload.js') },
  {
    ...common,
    entryPoints: {
      app: at('src/control/app.ts'),
      settings: at('src/control/windows/settings.ts'),
      effects: at('src/control/windows/effects.ts'),
      perf: at('src/control/windows/perf.ts'),
    },
    outdir: at('dist/ui'),
    format: 'iife',
    platform: 'browser',
    target: 'chrome130',
  },
  { ...common, sourcemap: false, entryPoints: [at('src/meet/engine-worker.ts')], outfile: at('dist/meet/engine-worker.js'), format: 'iife', platform: 'browser', target: 'chrome130' },
];

(async () => {
  core.copyCss(root);
  if (watch) {
    for (const b of builds) await (await esbuild.context(b)).watch();
    console.log('watching', version);
  } else {
    await Promise.all(builds.map((b) => esbuild.build(b)));
    console.log('built', version);
  }
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
