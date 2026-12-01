import crypto from "node:crypto";
import { promisify } from "node:util";

// Convert callback-based crypto.scrypt into an async/await function so it doesn't block the event loop
const scryptAsync = promisify(crypto.scrypt);

export async function hashPassword(password: string): Promise<string> {
  // 1. Generate a unique, random 16-byte salt (prevents Rainbow Table attacks)
  const salt = crypto.randomBytes(16).toString("hex");

  // 2. Derive a 64-byte cryptographic key from the password and salt
  const derivedKeyRaw = (await scryptAsync(password, salt, 64)) as Buffer;

  // 3. Convert the raw binary Buffer into a readable hexadecimal string
  const hashHex = derivedKeyRaw.toString("hex");

  // 4. Store both salt and hash together separated by a colon
  return `${salt}:${hashHex}`;
}

export async function comparePasswords(
  password: string,
  storedValue: string
): Promise<boolean> {
  // 1. Split the stored "salt:hash" string into its two parts
  const [salt, originalHashHex] = storedValue.split(":");

  // Guard against malformed stored hashes (also narrows types for TypeScript strict mode)
  if (!salt || !originalHashHex) {
    return false;
  }

  // 2. Re-hash the incoming password attempt using the original stored salt
  const derivedKeyRaw = (await scryptAsync(password, salt, 64)) as Buffer;

  // 3. Convert the stored hexadecimal hash back into a raw binary Buffer
  const originalHashBuffer = Buffer.from(originalHashHex, "hex");

  // 4. Verify identical buffer lengths (crypto.timingSafeEqual throws if lengths differ)
  if (originalHashBuffer.length !== derivedKeyRaw.length) {
    return false;
  }

  // 5. Perform a constant-time comparison to prevent timing attacks
  return crypto.timingSafeEqual(originalHashBuffer, derivedKeyRaw);
}