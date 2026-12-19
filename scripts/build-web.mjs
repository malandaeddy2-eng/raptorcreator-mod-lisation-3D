// Assemble le dossier "dist" : coque + appli + three.js + manifeste de mise à jour.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execSync } from 'node:child_process';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const ver = JSON.parse(fs.readFileSync(path.join(root, 'web/version.json'), 'utf8'));
const out = path.join(root, 'dist');

// Numéro de build : augmente tout seul à chaque commit (rien à penser à modifier).
let build = process.env.BUILD_NUMBER ? parseInt(process.env.BUILD_NUMBER, 10) : NaN;
if (!Number.isInteger(build)) build = parseInt(execSync('git rev-list --count HEAD', { cwd: root }).toString().trim(), 10);
if (!Number.isInteger(build) || build < 1) throw new Error('Numéro de build introuvable');

const repo = process.env.GITHUB_REPOSITORY;
const base = process.env.UPDATE_BASE_URL ||
  (repo ? `https://${repo.split('/')[0].toLowerCase()}.github.io/${repo.split('/')[1]}/` : '');
if (!base || !base.endsWith('/')) throw new Error('UPDATE_BASE_URL (finissant par /) ou GITHUB_REPOSITORY requis');

const sub = (s) => s
  .replaceAll('__APP_VERSION__', ver.version)
  .replaceAll('__APP_BUILD__', String(build))
  .replaceAll('__BUNDLED_BUILD__', String(build))
  .replaceAll('__UPDATE_BASE__', base);

fs.rmSync(out, { recursive: true, force: true });
fs.cpSync(path.join(root, 'web'), out, { recursive: true });
for (const f of ['index.html', 'app.html']) {
  const p = path.join(out, f);
  fs.writeFileSync(p, sub(fs.readFileSync(p, 'utf8')));
}
const app = fs.readFileSync(path.join(out, 'app.html'));
if (!app.includes(`atelier-app-build=${build};`)) throw new Error('Marqueur de version absent de app.html');
if (/__APP_|__BUNDLED_|__UPDATE_/.test(app.toString() + fs.readFileSync(path.join(out, 'index.html'), 'utf8'))) throw new Error('Jeton non remplacé');

const manifest = {
  version: ver.version,
  build,
  minShell: ver.minShell || 1,
  file: 'app.html',
  sha256: crypto.createHash('sha256').update(app).digest('hex'),
  size: app.length,
  notes: ver.notes || '',
  date: new Date().toISOString(),
};
fs.writeFileSync(path.join(out, 'manifest.json'), JSON.stringify(manifest, null, 2));
fs.writeFileSync(path.join(out, '.nojekyll'), '');
console.log(`dist prêt : v${manifest.version} (build ${build}) -> ${base}`);
