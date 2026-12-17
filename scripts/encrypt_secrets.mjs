// 把 .secrets/app-secrets.json（明文源文件，不入库）加密成 web/assets/secrets.dat。
// 输出格式：ASCII "XSSEC1" + 12 字节 IV + AES-256-GCM 密文（含 16 字节 tag）。
// 解密在原生 MainActivity.java 里做（同一把密钥），App 启动时经桥接交给网页。
// 用法：node scripts/encrypt_secrets.mjs
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createCipheriv, randomBytes } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const KEY_HEX = '7a993f8a97f9f31fee05db51cd0b30615a5cbca157ad0dec47f81f13ec9fd924';
const source = join(root, '.secrets', 'app-secrets.json');
const target = join(root, 'web', 'assets', 'secrets.dat');

if (!existsSync(source)) {
  console.error('缺少明文源文件：' + source);
  process.exit(1);
}
const plain = readFileSync(source);
JSON.parse(plain.toString('utf8'));
const key = Buffer.from(KEY_HEX, 'hex');
const iv = randomBytes(12);
const cipher = createCipheriv('aes-256-gcm', key, iv);
const body = Buffer.concat([cipher.update(plain), cipher.final()]);
const tag = cipher.getAuthTag();
const out = Buffer.concat([Buffer.from('XSSEC1', 'ascii'), iv, body, tag]);
writeFileSync(target, out);
console.log('已生成 ' + target + '（' + out.length + ' 字节）');
