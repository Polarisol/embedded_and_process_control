#!/usr/bin/env node
/*
 * Encrypts a teacher-only script so it can sit in this public repository.
 *
 *   TEACHER_PASSWORD='the password' node tools/encrypt-teacher.mjs <plain.js> <out.enc.json>
 *
 * The site decrypts it in the browser when it is opened with ?teacher=<password>
 * (see "Teacher mode" in js/app.js and the README). Keep the readable <plain.js>
 * outside this repository. Use the same password for every teacher-only file.
 *
 * AES-256-GCM, with the key made from the password by PBKDF2-SHA-256 with ITERATIONS
 * rounds and a random salt, so each guess at the password is slow.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { webcrypto as crypto } from 'node:crypto';

const ITERATIONS = 600000;
const [plainPath, outPath] = process.argv.slice(2);
const password = process.env.TEACHER_PASSWORD;
if (!plainPath || !outPath || !password) {
  console.error("Usage: TEACHER_PASSWORD='...' node tools/encrypt-teacher.mjs <plain.js> <out.enc.json>");
  process.exit(1);
}

const b64 = (bytes) => Buffer.from(bytes).toString('base64');
const salt = crypto.getRandomValues(new Uint8Array(16));
const iv = crypto.getRandomValues(new Uint8Array(12));
const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveKey']);
const key = await crypto.subtle.deriveKey(
  { name: 'PBKDF2', hash: 'SHA-256', salt, iterations: ITERATIONS },
  base, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, readFileSync(plainPath));

writeFileSync(outPath, JSON.stringify({
  format: 'teacher-aes-gcm-1', iterations: ITERATIONS, salt: b64(salt), iv: b64(iv), data: b64(new Uint8Array(data)),
}) + '\n');
console.log(`Encrypted ${plainPath} → ${outPath}`);
