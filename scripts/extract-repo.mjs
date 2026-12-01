// Splits the repomix-style text dump into real files under content/repo/.
// Usage: node scripts/extract-repo.mjs <dump.txt>
import fs from 'node:fs';
import path from 'node:path';

const dump = process.argv[2];
if (!dump) throw new Error('pass the dump path');

const KEEP = [
  /^routes\//, /^bootstrap\/app\.php$/, /^app\//, /^database\/(migrations|seeders)\//,
  /^resources\/views\/(layouts|partials\/flash|items|dashboard)/,
  /^tests\/Feature\/(RoleAccessTest|ItemApiTest|FleetTest)\.php$/,
  /^legacy\/Item-Catalog-Master-Data\/(connection|add-form|delete-form|output-form)\.php$/,
  /^config\/auth\.php$/,
];

const lines = fs.readFileSync(dump, 'utf8').split('\n');
const sep = /^={20,}$/;
const files = [];
for (let i = 0; i < lines.length; i++) {
  if (sep.test(lines[i]) && /^FILE: /.test(lines[i + 1] ?? '') && sep.test(lines[i + 2] ?? '')) {
    files.push({ path: lines[i + 1].slice(6).trim(), start: i + 3 });
  }
}
files.forEach((f, n) => {
  let end = n + 1 < files.length ? files[n + 1].start - 3 : lines.length;
  f.body = lines.slice(f.start, end).join('\n').replace(/\s+$/, '') + '\n';
});

let written = 0;
for (const f of files) {
  if (!KEEP.some((re) => re.test(f.path))) continue;
  const out = path.join('content/repo', f.path);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, f.body);
  written++;
}
console.log(`parsed ${files.length} files, wrote ${written}`);
