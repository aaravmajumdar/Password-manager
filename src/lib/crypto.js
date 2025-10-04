// Web Crypto helper for client-side encryption of vault entries
// KDF: Argon2id (via argon2-browser WASM)
// Cipher: AES-256-GCM with 96-bit IV

import argon2 from 'argon2-browser'

const enc = new TextEncoder()
const dec = new TextDecoder()

function bufToBase64(buf) {
  const bytes = new Uint8Array(buf)
  let binary = ''
  for (let i = 0; i < bytes.byteLength; i++) binary += String.fromCharCode(bytes[i])
  return btoa(binary)
}

function base64ToBuf(b64) {
  const binary = atob(b64)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  return bytes.buffer
}

export function randomBytes(length) {
  const arr = new Uint8Array(length)
  crypto.getRandomValues(arr)
  return arr
}

async function deriveKeyArgon2(passphrase, saltBytes) {
  const res = await argon2.hash({
    pass: enc.encode(passphrase),
    salt: saltBytes,
    type: argon2.ArgonType.Argon2id,
    time: 3,
    mem: 65536, // 64 MiB
    parallelism: 1,
    hashLen: 32,
    raw: true,
  })
  const keyBytes = new Uint8Array(res.hash)
  return crypto.subtle.importKey('raw', keyBytes, { name: 'AES-GCM' }, false, ['encrypt', 'decrypt'])
}

async function deriveKeyPBKDF2(passphrase, saltBytes, iterations = 310000) {
  const baseKey = await crypto.subtle.importKey(
    'raw',
    enc.encode(passphrase),
    'PBKDF2',
    false,
    ['deriveKey']
  )
  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: saltBytes,
      iterations,
      hash: 'SHA-256',
    },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  )
}

export async function encryptVaultPayload(passphrase, payload) {
  const salt = randomBytes(16)
  const iv = randomBytes(12)
  const key = await deriveKeyArgon2(passphrase, salt)
  const plaintext = enc.encode(JSON.stringify(payload))
  const ciphertext = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, plaintext)
  return {
    v: 2,
    kdf: 'argon2id',
    kdfparams: { time: 3, mem: 65536, parallelism: 1, dklen: 32 },
    salt: bufToBase64(salt.buffer),
    iv: bufToBase64(iv.buffer),
    ct: bufToBase64(ciphertext), // GCM tag is appended in WebCrypto
  }
}

export async function decryptVaultPayload(passphrase, encObj) {
  const salt = base64ToBuf(encObj.salt)
  const iv = base64ToBuf(encObj.iv)
  const ct = base64ToBuf(encObj.ct)
  const isPBKDF2 = encObj.kdf === 'pbkdf2' || encObj.v === 1
  const key = isPBKDF2
    ? await deriveKeyPBKDF2(passphrase, new Uint8Array(salt), encObj?.kdfparams?.iterations || 310000)
    : await deriveKeyArgon2(passphrase, new Uint8Array(salt))
  const plaintext = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: new Uint8Array(iv) }, key, ct)
  return JSON.parse(dec.decode(plaintext))
}

