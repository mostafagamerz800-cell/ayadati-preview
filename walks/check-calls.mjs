/* Guard against the class of bug that broke the visit save: a helper that is called
   but never defined anywhere in the built file. Run after every edit to index.html. */
import fs from 'node:fs';
const file = process.argv[2] || '/home/sandbox/repo/index.html';
const s = fs.readFileSync(file, 'utf8');
const called = new Set();
for (const m of s.matchAll(/\b(pf[A-Z][A-Za-z0-9_]*)\s*\(/g)) called.add(m[1]);
const defined = new Set();
for (const m of s.matchAll(/function\s+(pf[A-Z][A-Za-z0-9_]*)\s*\(/g)) defined.add(m[1]);
for (const m of s.matchAll(/\b(?:var|let|const)\s+(pf[A-Z][A-Za-z0-9_]*)\s*=/g)) defined.add(m[1]);
for (const m of s.matchAll(/\b(pf[A-Z][A-Za-z0-9_]*)\s*=\s*(?:async\s*)?(?:function|\()/g)) defined.add(m[1]);
// names that are parameters somewhere, not helpers
const params = new Set();
for (const m of s.matchAll(/[(,]\s*(pf[A-Z][A-Za-z0-9_]*)\s*[,)]/g)) params.add(m[1]);
const missing = [...called].filter((n) => !defined.has(n) && !params.has(n)).sort();
if (missing.length) {
  console.error('CALLED BUT NEVER DEFINED: ' + missing.join(', '));
  process.exit(1);
}
console.log('ok: every pf* call has a definition (' + called.size + ' calls, ' + defined.size + ' definitions)');
