// A member's own provider key, sealed for QuPai where it is typed: a compact JWE (alg ECDH-ES, direct key
// agreement on P-256 with the Concat KDF of RFC 7518 §4.6, enc A256GCM) to QuPai's current transport key, of
// {v: 1, provider, tenant, user, iat, secret}. Web Crypto does it, in the browser and in Node alike, so the
// key itself never reaches the host that serves this page, a log or a session.
const text = value => new TextEncoder().encode(value)
function b64url(bytes) {
  let binary = ''
  for (const byte of new Uint8Array(bytes)) binary += String.fromCharCode(byte)
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}
function join(...parts) {
  const out = new Uint8Array(parts.reduce((n, part) => n + part.length, 0))
  let at = 0
  for (const part of parts) { out.set(part, at); at += part.length }
  return out
}
const u32 = n => new Uint8Array([n >>> 24, n >>> 16 & 255, n >>> 8 & 255, n & 255])

// Concat KDF (NIST SP 800-56A): one SHA-256 round gives the 256-bit key; no party information.
async function contentKey(subtle, shared) {
  const enc = text('A256GCM')
  const info = join(u32(enc.length), enc, u32(0), u32(0), u32(256))
  return new Uint8Array(await subtle.digest('SHA-256', join(u32(1), new Uint8Array(shared), info)))
}

export const sealable = subtle => !!subtle && typeof subtle.deriveBits === 'function'

/** `key` is the transport key QuPai gives ({kid, x, y}); `now` in milliseconds. */
export async function sealCredential(subtle, key, { provider, tenant, user, secret }, now = Date.now()) {
  if (!key?.kid || !key.x || !key.y) throw new Error('no encryption key')
  const curve = { name: 'ECDH', namedCurve: 'P-256' }
  const recipient = await subtle.importKey('jwk', { kty: 'EC', crv: 'P-256', x: key.x, y: key.y }, curve, false, [])
  const ephemeral = await subtle.generateKey(curve, true, ['deriveBits'])
  const epk = await subtle.exportKey('jwk', ephemeral.publicKey)
  const header = b64url(text(JSON.stringify({
    alg: 'ECDH-ES', enc: 'A256GCM', kid: key.kid, epk: { kty: 'EC', crv: 'P-256', x: epk.x, y: epk.y },
  })))
  const shared = await subtle.deriveBits({ name: 'ECDH', public: recipient }, ephemeral.privateKey, 256)
  const cek = await subtle.importKey('raw', await contentKey(subtle, shared), 'AES-GCM', false, ['encrypt'])
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const payload = text(JSON.stringify({ v: 1, provider, tenant, user, iat: Math.floor(now / 1000), secret }))
  const sealed = new Uint8Array(await subtle.encrypt({ name: 'AES-GCM', iv, additionalData: text(header), tagLength: 128 }, cek, payload))
  payload.fill(0)
  // Direct key agreement: no encrypted key, so the second part is empty.
  return header + '..' + b64url(iv) + '.' + b64url(sealed.subarray(0, sealed.length - 16)) + '.' + b64url(sealed.subarray(sealed.length - 16))
}
