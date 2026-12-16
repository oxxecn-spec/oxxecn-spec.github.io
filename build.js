/**
 * Cloudflare Pages build step.
 *
 * The site is 100% static: every .html file at the repo root is a real page.
 * Cloudflare Pages is configured with:
 *   - build command : npm run build
 *   - output dir    : dist
 *
 * So this script copies the static site (repo root) into dist/, excluding
 * the files that must never be published (build tooling, VCS metadata,
 * generated artifacts). Nothing is transformed - the copy is byte-for-byte,
 * so what GitHub Pages serves from the repo root is exactly what Cloudflare
 * Pages serves from dist/.
 */
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const OUT = path.join(ROOT, 'dist');

// 说明：
// - package.json / build.js / README.md 属于构建工具，不应随站点发布
// - _headers 是 Cloudflare Pages 的自定义响应头配置，必须留在输出目录中才生效，
//   因此它不在排除清单里：输出到 dist/ 时会被复制进去，输出到仓库根目录时原地生效
const EXCLUDED_NAMES = new Set([
  'dist', 'node_modules', '.git', '.github', '.gitignore',
  'package.json', 'package-lock.json', 'build.js', '.DS_Store', '.wrangler',
  'README.md',
]);

const EXCLUDED_EXTS = new Set(['.log']);

function copyDir(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  let files = 0;
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    if (EXCLUDED_NAMES.has(entry.name)) continue;
    const s = path.join(src, entry.name);
    const d = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      files += copyDir(s, d);
    } else if (entry.isFile()) {
      if (EXCLUDED_EXTS.has(path.extname(entry.name))) continue;
      fs.copyFileSync(s, d);
      files++;
    }
  }
  return files;
}

fs.rmSync(OUT, { recursive: true, force: true });
const count = copyDir(ROOT, OUT);
console.log(`[build] copied ${count} files into dist/`);
console.log(`[build] entry point: dist/index.html`);
