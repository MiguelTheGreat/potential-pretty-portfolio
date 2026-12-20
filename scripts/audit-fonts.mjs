import fs from 'node:fs';
import path from 'node:path';

const BANNED = ['monospace', 'font-mono', 'jetbrains', 'jakarta', 'space grotesk'];
const ROOTS = ['src', 'index.html'];

function scan(target) {
  if (!fs.existsSync(target)) return [];
  const stat = fs.statSync(target);
  if (stat.isDirectory()) {
    return fs.readdirSync(target).flatMap((f) => scan(path.join(target, f)));
  }
  const content = fs.readFileSync(target, 'utf8').toLowerCase();
  const hits = [];
  for (const term of BANNED) {
    if (content.includes(term)) hits.push({ file: target, term });
  }
  return hits;
}

const findings = ROOTS.flatMap(scan);
if (findings.length > 0) {
  console.error('Typography audit FAILED:', findings);
  process.exit(1);
}
console.log('Typography audit PASSED: zero banned fonts found.');
