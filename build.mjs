// Ctrl+Move build: bundles src/ with esbuild and copies public/ into dist/.
// `npm run build`  → production bundle in dist/
// `npm run dev`    → local server at http://localhost:5173 with rebuild on save
import * as esbuild from 'esbuild';
import { cpSync, mkdirSync, rmSync, readFileSync, writeFileSync } from 'node:fs';

const serve = process.argv.includes('--serve');
const outdir = 'dist';

rmSync(outdir, { recursive: true, force: true });
mkdirSync(`${outdir}/assets`, { recursive: true });
cpSync('public', outdir, { recursive: true });

// On-device posture engine (MediaPipe Pose, Apache-2.0). Served from our own
// origin so scans work offline and no image ever leaves the device. The heavy
// model is left out: lite runs Posture Guard, full runs the photo scan.
const POSE_SRC = 'node_modules/@mediapipe/pose';
const POSE_FILES = [
  'pose.js', 'pose_web.binarypb', 'pose_solution_packed_assets_loader.js', 'pose_solution_packed_assets.data',
  'pose_solution_simd_wasm_bin.js', 'pose_solution_simd_wasm_bin.wasm', 'pose_solution_simd_wasm_bin.data',
  'pose_solution_wasm_bin.js', 'pose_solution_wasm_bin.wasm',
  'pose_landmark_lite.tflite', 'pose_landmark_full.tflite',
];
mkdirSync(`${outdir}/vendor/pose`, { recursive: true });
for (const f of POSE_FILES) cpSync(`${POSE_SRC}/${f}`, `${outdir}/vendor/pose/${f}`);
cpSync(`${POSE_SRC}/README.md`, `${outdir}/vendor/pose/README.md`);

// Fonts, self-hosted (SIL Open Font License) so the app makes no third-party requests.
const FONTS = {
  'figtree.woff2': 'node_modules/@fontsource-variable/figtree/files/figtree-latin-wght-normal.woff2',
  'schibsted-grotesk.woff2': 'node_modules/@fontsource-variable/schibsted-grotesk/files/schibsted-grotesk-latin-wght-normal.woff2',
  'dm-mono-500.woff2': 'node_modules/@fontsource/dm-mono/files/dm-mono-latin-500-normal.woff2',
};
mkdirSync(`${outdir}/fonts`, { recursive: true });
for (const [name, src] of Object.entries(FONTS)) cpSync(src, `${outdir}/fonts/${name}`);

// Stamp the service worker cache name so each deploy refreshes offline files.
const swPath = `${outdir}/sw.js`;
writeFileSync(swPath, readFileSync(swPath, 'utf8').replace('__BUILD__', String(Date.now())));

const options = {
  entryPoints: { app: 'src/main.jsx' },
  bundle: true,
  outdir: `${outdir}/assets`,
  format: 'esm',
  jsx: 'automatic',
  target: ['es2020', 'safari15'],
  minify: !serve,
  sourcemap: serve ? 'inline' : false,
  define: { 'process.env.NODE_ENV': JSON.stringify(serve ? 'development' : 'production') },
  logLevel: 'info',
};

if (serve) {
  const ctx = await esbuild.context(options);
  await ctx.watch();
  const { port } = await ctx.serve({ servedir: outdir, port: 5173 });
  console.log(`\n  Ctrl+Move running at http://localhost:${port}\n`);
} else {
  await esbuild.build(options);
  console.log('Built Ctrl+Move into dist/');
}
