#!/usr/bin/env node
/* تشفير بيانات التطبيق (catalog.js / sections.js / catalog-hosted.js) بمفتاح مشتق من المفتاح الخاص.
   بيشتغل على الجهاز بس — المفتاح الخاص مبيخرجش من الملف اللي انت بتحدده، ومبيتطبعش ولا بيتحفظ في الريبو.
   الاستخدام:
     node tools/encrypt_data.mjs <ملف-المفتاح-الخاص.json> [رقم-مفتاح-البيانات=1] [اسم-ملف:مسار ...]
   من غير أسماء ملفات بيشفّر التلاتة من جذر الريبو ويكتب enc/<name>.enc.
   نفس الخوارزمية اللي في tools/encrypt-data.html و tools/license-admin.html:
     key = SHA-256('abujabal-content-key-v1|' + ep + '|' + privateJwk.d)
     ملف = 'AJS1.' + ep + '.' + base64url(iv(12) || AES-GCM(key, iv, AAD=name, text)) */
import { readFile, writeFile } from 'node:fs/promises';
import { createHash, webcrypto as crypto } from 'node:crypto';
import path from 'node:path';

const NAMES = ['catalog', 'sections', 'catalog-hosted'];
const root = path.resolve(new URL('..', import.meta.url).pathname);

function b64u(buf) {
  return Buffer.from(buf).toString('base64url');
}

async function dataKey(privJwk, ep) {
  const digest = createHash('sha256').update(`abujabal-content-key-v1|${ep}|${privJwk.d}`, 'utf8').digest();
  return crypto.subtle.importKey('raw', digest, 'AES-GCM', false, ['encrypt']);
}

async function encryptOne(key, ep, name, text) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv, additionalData: new TextEncoder().encode(name) },
    key,
    new TextEncoder().encode(text)
  );
  const all = new Uint8Array(12 + ct.byteLength);
  all.set(iv); all.set(new Uint8Array(ct), 12);
  return `AJS1.${ep}.${b64u(all)}`;
}

const [privPath, epArg, ...pairs] = process.argv.slice(2);
if (!privPath) {
  console.error('الاستخدام: node tools/encrypt_data.mjs <ملف-المفتاح-الخاص.json> [ep=1] [name:path ...]');
  process.exit(2);
}
const ep = parseInt(epArg || '1', 10) || 1;
const priv = JSON.parse(await readFile(privPath, 'utf8'));
if (!priv || !priv.d) { console.error('الملف ده مش ملف مفتاح خاص (مفيش d)'); process.exit(2); }

const jobs = pairs.length
  ? pairs.map(p => { const i = p.indexOf(':'); return { name: p.slice(0, i), file: p.slice(i + 1) }; })
  : NAMES.map(n => ({ name: n, file: path.join(root, n + '.js') }));

const key = await dataKey(priv, ep);
for (const { name, file } of jobs) {
  const text = await readFile(file, 'utf8');
  const enc = await encryptOne(key, ep, name, text);
  const out = path.join(root, 'enc', name + '.enc');
  await writeFile(out, enc, 'utf8');
  const sha = createHash('sha256').update(text, 'utf8').digest('hex');
  console.log(`${name}.js  ${Buffer.byteLength(text, 'utf8')} بايت  sha256 ${sha}  ->  enc/${name}.enc (${enc.length} حرف)`);
}
