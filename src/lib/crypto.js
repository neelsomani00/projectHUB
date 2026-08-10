// Hashes a string with SHA-256 using the browser's built-in Web Crypto API.
// Requires a secure context (https:// or localhost) — see README for notes
// on testing this locally.
export async function sha256Hex(str) {
  const enc = new TextEncoder().encode(str);
  const buf = await crypto.subtle.digest('SHA-256', enc);
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
