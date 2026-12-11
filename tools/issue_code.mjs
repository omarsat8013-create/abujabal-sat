#!/usr/bin/env node
/* إصدار كود تفعيل من سطر الأوامر (بديل tools/license-admin.html لما تحتاج تصدر أكواد بسرعة).
   المفتاح الخاص بيتقرا من ملف وبس — مبيتطبعش ولا بيتحفظ في الريبو.
   الاستخدام:
     node tools/issue_code.mjs <priv.json> <رقم-الجهاز> [اسم] [ينتهي YYYY-MM-DD] [ep=1]
   بيطبع الكود كامل (سطر واحد) + رقم الكود اللي بيتلغي بيه بعدين. */
import { readFile } from 'node:fs/promises';
import { createHash, webcrypto as crypto } from 'node:crypto';

const [privPath, device, name = '', expDate = '', epArg = '1'] = process.argv.slice(2);
if (!privPath || !device) {
  console.error('الاستخدام: node tools/issue_code.mjs <priv.json> <DEV-ICE-CODE> [اسم] [YYYY-MM-DD] [ep=1]');
  process.exit(2);
}
const ep = parseInt(epArg, 10) || 1;
const priv = JSON.parse(await readFile(privPath, 'utf8'));
if (!priv || !priv.d) { console.error('الملف ده مش ملف مفتاح خاص (مفيش d)'); process.exit(2); }

const b64u = b => Buffer.from(b).toString('base64url');
const d = device.trim().toUpperCase();

const idBytes = crypto.getRandomValues(new Uint8Array(8));
const AL = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
let idc = '';
for (const b of idBytes) idc += AL[b % 32];

const kb = createHash('sha256').update(`abujabal-content-key-v1|${ep}|${priv.d}`, 'utf8').digest();
const payload = {
  i: idc,
  k: b64u(kb),
  ke: ep,
  d,
  n: name.trim(),
  e: expDate ? new Date(expDate + 'T23:59:59').toISOString() : 0,
  t: Date.now(),
};

const key = await crypto.subtle.importKey('jwk', priv, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
const pay = Buffer.from(JSON.stringify(payload), 'utf8');
const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, pay);
const code = `${b64u(pay)}.${b64u(new Uint8Array(sig))}`;
console.log(`DEVICE ${d}  CODEID ${idc}  LEN ${code.length}`);
console.log(code);
