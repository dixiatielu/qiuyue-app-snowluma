import { build } from 'esbuild';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const pkgRoot = dirname(fileURLToPath(import.meta.url));

/**
 * Static projection of a local SnowLuma catalog produced by `catalog.ts` for offline
 * App Registry discovery (ADR-0020).
 */
async function staticCatalog(catalogPath) {
  const bundled = await build({
    entryPoints: [join(pkgRoot, 'catalog.ts')],
    bundle: true,
    platform: 'node',
    format: 'esm',
    target: 'node24',
    external: ['node:*'],
    write: false,
  });
  const scratch = mkdtempSync(join(tmpdir(), 'qiuyue-snowluma-catalog-'));
  try {
    const file = join(scratch, 'catalog.mjs');
    writeFileSync(file, bundled.outputFiles[0].text);
    const { loadSnowlumaStaticCatalog } = await import(pathToFileURL(file).href);
    return loadSnowlumaStaticCatalog(catalogPath);
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }
}

/**
 * Build the standalone third-party `snowluma` SDK v3 App package into `targetDir` (default `./dist`).
 *
 * Keeps `@snowluma/sdk` and `qiuyue-app-sdk` external (never vendoring upstream SDK source).
 * Install into Qiuyue OS with `npm start -- apps install /path/to/qiuyue-app-snowluma/dist`.
 */
export async function buildSnowlumaApp(targetDir = resolve(pkgRoot, 'dist'), options = {}) {
  const allowMissingCatalog = Boolean(options.allowMissingCatalog);
  const sdkPkg = join(pkgRoot, 'node_modules/@snowluma/sdk/package.json');
  if (!existsSync(sdkPkg)) {
    throw new Error('Missing @snowluma/sdk. Run "npm install" first.');
  }
  const manifestPath = join(pkgRoot, 'app.json');
  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
  const pkg = JSON.parse(readFileSync(join(pkgRoot, 'package.json'), 'utf8'));

  const catalogPath = process.env.QIUYUE_SNOWLUMA_CATALOG
    ? resolve(process.env.QIUYUE_SNOWLUMA_CATALOG)
    : resolve(pkgRoot, '.qiuyue-cache/snowluma/catalog.json');
  const hasCatalog = existsSync(catalogPath);
  if (!hasCatalog && !allowMissingCatalog) {
    throw new Error(
      `Missing local SnowLuma catalog at ${catalogPath}. Run "npm run sync" first, set QIUYUE_SNOWLUMA_CATALOG to an existing catalog file, or pass --allow-missing-catalog.`,
    );
  }

  const result = await build({
    entryPoints: [join(pkgRoot, 'index.ts')],
    bundle: true,
    platform: 'node',
    format: 'esm',
    target: 'node24',
    external: ['@snowluma/sdk', 'qiuyue-app-sdk', 'node:*'],
    write: false,
  });

  mkdirSync(targetDir, { recursive: true });
  writeFileSync(join(targetDir, 'index.mjs'), result.outputFiles[0].text);
  writeFileSync(join(targetDir, 'app.json'), JSON.stringify(manifest, null, 2) + '\n');
  const deployed = {
    name: pkg.name,
    version: manifest.version ?? pkg.version,
    private: true,
    type: 'module',
    dependencies: pkg.dependencies,
    overrides: pkg.overrides,
  };
  writeFileSync(join(targetDir, 'package.json'), JSON.stringify(deployed, null, 2) + '\n');

  if (hasCatalog) {
    const rawCatalog = JSON.parse(readFileSync(catalogPath, 'utf8'));
    const projected = await staticCatalog(catalogPath);
    const src = rawCatalog.source ?? {};
    const sdkVersion = src.sdkVersion ?? pkg.dependencies['@snowluma/sdk'];
    const normalized = {
      source: {
        name: src.name ?? 'SnowLuma',
        version: src.version ?? `${sdkVersion}${src.commit ? ` (${String(src.commit).slice(0, 12)})` : ''}`,
        license: src.license ?? 'SnowLuma Source-Available Non-Commercial License 1.0',
        ...(src.repository ? { url: src.repository } : {}),
        ...(src.commit ? { commit: src.commit } : {}),
        ...(src.sdkVersion ? { sdkVersion: src.sdkVersion } : {}),
      },
      ...(projected.frequent ? { frequent: projected.frequent } : {}),
      actions: projected.actions,
    };
    writeFileSync(join(targetDir, 'catalog.json'), JSON.stringify(normalized, null, 2) + '\n');
    const licensePath = join(dirname(catalogPath), 'LICENSE');
    if (existsSync(licensePath)) {
      cpSync(licensePath, join(targetDir, 'LICENSE'));
    }
  }

  return { targetDir, hasCatalog };
}

export const buildApp = buildSnowlumaApp;
export default buildSnowlumaApp;

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const args = process.argv.slice(2);
  const allowMissingCatalog = args.includes('--allow-missing-catalog');
  const positional = args.filter(arg => !arg.startsWith('--'));
  const target = positional[0] ? resolve(positional[0]) : resolve(pkgRoot, 'dist');
  const { targetDir, hasCatalog } = await buildSnowlumaApp(target, { allowMissingCatalog });
  console.log(`snowluma: ${targetDir}${hasCatalog ? ' (with local catalog.json + LICENSE)' : ' (built without catalog.json via --allow-missing-catalog)'}`);
}
