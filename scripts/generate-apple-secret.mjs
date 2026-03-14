/**
 * Generate Apple Client Secret JWT for Supabase Apple Sign In
 *
 * Usage:
 *   node scripts/generate-apple-secret.mjs \
 *     --key-path ~/path/to/AuthKey_XXXXXXXXXX.p8 \
 *     --key-id YOUR_KEY_ID \
 *     --team-id P3A53LS3TS \
 *     --client-id com.synchronicity.iching
 *
 * The output JWT goes into Supabase Dashboard → Authentication → Providers → Apple → Secret Key
 */

import { readFileSync } from "fs";
import { createPrivateKey, createSign } from "crypto";

// --- Parse CLI args ---
const args = process.argv.slice(2);
function getArg(name) {
  const idx = args.indexOf(`--${name}`);
  if (idx === -1 || idx + 1 >= args.length) return null;
  return args[idx + 1];
}

const keyPath = getArg("key-path");
const keyId = getArg("key-id");
const teamId = getArg("team-id") || "P3A53LS3TS";
const clientId = getArg("client-id") || "com.synchronicity.iching";

if (!keyPath || !keyId) {
  console.error(`
Usage:
  node scripts/generate-apple-secret.mjs \\
    --key-path ~/path/to/AuthKey_XXXXXXXXXX.p8 \\
    --key-id YOUR_KEY_ID \\
    --team-id P3A53LS3TS \\
    --client-id com.synchronicity.iching

  --key-path   Path to the .p8 file downloaded from Apple
  --key-id     The 10-character Key ID from Apple Developer portal
  --team-id    Your Apple Team ID (default: P3A53LS3TS)
  --client-id  Your app's bundle ID (default: com.synchronicity.iching)
`);
  process.exit(1);
}

// --- Build JWT ---
const now = Math.floor(Date.now() / 1000);
const expiry = now + 15777000; // ~6 months (maximum Apple allows)

const header = {
  alg: "ES256",
  kid: keyId,
};

const payload = {
  iss: teamId,
  iat: now,
  exp: expiry,
  aud: "https://appleid.apple.com",
  sub: clientId,
};

function base64url(obj) {
  return Buffer.from(JSON.stringify(obj))
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

const headerB64 = base64url(header);
const payloadB64 = base64url(payload);
const signingInput = `${headerB64}.${payloadB64}`;

// Read .p8 private key
const pem = readFileSync(keyPath, "utf8");
const privateKey = createPrivateKey({ key: pem, format: "pem" });

// Sign with ES256 (ECDSA P-256 + SHA-256)
const sign = createSign("SHA256");
sign.update(signingInput);
const derSig = sign.sign({ key: privateKey, dsaEncoding: "ieee-p1363" });

const signatureB64 = derSig
  .toString("base64")
  .replace(/=/g, "")
  .replace(/\+/g, "-")
  .replace(/\//g, "_");

const jwt = `${signingInput}.${signatureB64}`;

console.log("\n=== Apple Client Secret JWT ===\n");
console.log(jwt);
console.log("\n=== Configuration ===");
console.log(`Team ID:   ${teamId}`);
console.log(`Key ID:    ${keyId}`);
console.log(`Client ID: ${clientId}`);
console.log(`Expires:   ${new Date(expiry * 1000).toISOString()}`);
console.log("\nPaste this JWT into Supabase Dashboard → Auth → Providers → Apple → Secret Key");
console.log(`Put "${clientId}" in the Client IDs field.\n`);
