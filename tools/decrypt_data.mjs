#!/usr/bin/env node
/* فك تشفير بيانات التطبيق (enc/*.enc) للمراجعة أو التعديل.
   المفتاح الخاص بيتقرا من ملف، ومبيتطبعش. الناتج بيتكتب في مجلد (افتراضي /tmp/ajs-plain) — مش في الريبو.
   الاستخدام:
     node tools/decrypt_data.mjs <ملف-المفتاح-الخاص.json> [رقم-مفتاح-البيانات=1] [مجلد-الناتج]
   بعد التعديل: node tools/encrypt_data.mjs <priv> <ep>  — وبعدين زوّد رقم النسخة. */
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createHash, webcrypto as crypto } from 'node:crypto';
import path from 'node:path';

const NAMES = ['catalog', 'sections', 'catalog-hosted'];
const root = path.resolve(new URL('..', import.meta.url).pathname);
const [privPath, epArg, outArg] = process.argv.slice(2);
if (!privPath) {
  console.error('الاستخدام: node tools/decrypt_data.mjs <priv.json> [ep=1] [مجلد-الناتج]');
  process.exit(2);
}
const ep = parseInt(epArg || '1', 10) || 1;
const out = outArg || '/tmp/ajs-plain';
const priv = JSON.parse(await readFile(privPath, 'utf8'));
if (!priv || !priv.d) { console.error('الملف ده مش ملف مفتاح خاص (مفيش d)'); process.exit(2); }

const digest = createHash('sha256').update(`abujabal-content-key-v1|${ep}|${priv.d}`, 'utf8').digest();
const key = await crypto.subtle.importKey('raw', digest, 'AES-GCM', false, ['decrypt']);
await mkdir(out, { recursive: true });

for (const name of NAMES) {
  const txt = await readFile(path.join(root, 'enc', name + '.enc'), 'utf8');
  const m = txt.trim().split('.');
  if (m.length !== 3 || m[0] !== 'AJS1') throw new Error('شكل ملف مش معروف: ' + name);
  if (m[1] !== String(ep)) console.log(`تحذير: ${name}.enc متشفر بمفتاح بيانات ${m[1]} مش ${ep}`);
  const raw = Buffer.from(m[2], 'base64url');
  const iv = raw.subarray(0, 12), ct = raw.subarray(12);
  const plain = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv, additionalData: new TextEncoder().encode(name) }, key, ct
  );
  const buf = Buffer.from(plain);
  await writeFile(path.join(out, name + '.js'), buf);
  console.log(`${name}.js  ${buf.length} بايت  ->  ${path.join(out, name + '.js')}`);
}
