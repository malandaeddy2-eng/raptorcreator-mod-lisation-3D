// Après "cap add android" : numéro de version Android = build du manifeste (doit toujours augmenter).
import fs from 'node:fs';
const m = JSON.parse(fs.readFileSync('dist/manifest.json', 'utf8'));
const f = 'android/app/build.gradle';
let s = fs.readFileSync(f, 'utf8');
const before = s;
s = s.replace(/versionCode\s+\d+/, `versionCode ${m.build}`).replace(/versionName\s+"[^"]*"/, `versionName "${m.version}"`);
if (s === before || !s.includes(`versionCode ${m.build}`)) throw new Error('build.gradle : versionCode introuvable');
fs.writeFileSync(f, s);
console.log(`Android : versionCode ${m.build}, versionName ${m.version}`);
