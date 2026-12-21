import { readFileSync, writeFileSync } from 'node:fs';

const appSource = readFileSync('web/js/app.js', 'utf8');
const changelogMatch = appSource.match(/var CHANGELOG = \[([\s\S]*?)\r?\n  \];/);
if (!changelogMatch) throw new Error('CHANGELOG not found');
const firstEntry = changelogMatch[1].match(/version: '([^']+)',\s*notes: \[([\s\S]*?)\]/);
if (!firstEntry) throw new Error('CHANGELOG entry not found');
const version = firstEntry[1];
const versionCode = '389'

// 更新日志：直接取应用内 CHANGELOG 第一条，改日志只改 app.js 一处
const notes = firstEntry[2].split('\n').map(function (line) {
  const m = line.replace(/\/\/.*$/, '').match(/'([^']*)'/);
  return m ? m[1] : '';
}).filter(Boolean);
if (!notes.length) throw new Error('notes empty');

const tpl = readFileSync('scripts/README.template.md', 'utf8');
let out = tpl;

out = out.split('{' + '版本号}').join(version);
out = out.split('<' + 'version>').join(version);
out = out.replace('| versionCode | 18 |', '| versionCode | ' + versionCode + ' |');
out = out.split('"versionCode": 18,').join('"versionCode": ' + versionCode + ',');
out = out.replace('<' + 'content>', notes.map(function (n) {
  return /^【.+】$/.test(n) ? '\n**' + n + '**' : '- ' + n;
}).join('\n').replace(/^\n/, ''));

// 项目结构里的 output 列表换成当前实际产物
out = out.replace(
  '├─ output/\n│  ├─ 星拾取图-1.1.7.apk\n│  ├─ xingshiqutu-1.1.7.apk\n│  └─ latest.json',
  '├─ output/                        # 每次发版的交付物\n│  ├─ xingshiqutu-' + version + '.apk\n│  ├─ latest.json\n│  └─ README.md'
);

// 统一成 CRLF，跟模板保持一致（生成结果的字节数才稳定）
out = out.replace(/\r?\n/g, '\r\n');

if (out.includes('<' + 'version>') || out.includes('<' + 'content>') || out.includes('{' + '版本号}')) {
  throw new Error('placeholder left');
}
if (out.includes('| versionCode | 18 |')) throw new Error('versionCode not replaced');

writeFileSync('README.md', out, 'utf8');
writeFileSync('output/README.md', out, 'utf8');
console.log(JSON.stringify({ bytes: Buffer.byteLength(out), lines: out.split('\n').length }));











