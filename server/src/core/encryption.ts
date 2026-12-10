import crypto from 'crypto';
import { config } from './config';

const ALGORITHM = 'aes-256-gcm';
const IV_LENGTH = 16; // 128 bits
const AUTH_TAG_LENGTH = 16; // 128 bits
const KEY_LENGTH = 32; // 256 bits

// Derive key from config encryption key using PBKDF2
function deriveKey(password: string, salt: Buffer): Buffer {
  return crypto.pbkdf2Sync(password, salt, 100000, KEY_LENGTH, 'sha256');
}

export function encrypt(plaintext: string): string {
  try {
    const salt = crypto.randomBytes(16);
    const iv = crypto.randomBytes(IV_LENGTH);
    const key = deriveKey(config.encryption.key, salt);

    const cipher = crypto.createCipheriv(ALGORITHM, key, iv, {
      authTagLength: AUTH_TAG_LENGTH,
    });

    const ciphertext = Buffer.concat([
      cipher.update(plaintext, 'utf8'),
      cipher.final(),
    ]);

    const authTag = cipher.getAuthTag();

    // Combine: salt + iv + authTag + ciphertext
    const combined = Buffer.concat([salt, iv, authTag, ciphertext]);
    return combined.toString('base64');
  } catch (error) {
    throw new Error(`Encryption failed: ${error}`);
  }
}

export function decrypt(encryptedData: string): string {
  try {
    const combined = Buffer.from(encryptedData, 'base64');

    // Extract components
    const salt = combined.subarray(0, 16);
    const iv = combined.subarray(16, 16 + IV_LENGTH);
    const authTag = combined.subarray(16 + IV_LENGTH, 16 + IV_LENGTH + AUTH_TAG_LENGTH);
    const ciphertext = combined.subarray(16 + IV_LENGTH + AUTH_TAG_LENGTH);

    const key = deriveKey(config.encryption.key, salt);

    const decipher = crypto.createDecipheriv(ALGORITHM, key, iv, {
      authTagLength: AUTH_TAG_LENGTH,
    });
    decipher.setAuthTag(authTag);

    const plaintext = Buffer.concat([
      decipher.update(ciphertext),
      decipher.final(),
    ]);

    return plaintext.toString('utf8');
  } catch (error) {
    throw new Error(`Decryption failed: ${error}`);
  }
}

// Hash for API keys, passwords (one-way)
export function hash(data: string): string {
  return crypto.createHash('sha256').update(data).digest('hex');
}

// Generate secure random token
export function generateToken(length: number = 32): string {
  return crypto.randomBytes(length).toString('hex');
}

// Verify hash
export function verifyHash(data: string, hashValue: string): boolean {
  const computedHash = hash(data);
  return crypto.timingSafeEqual(Buffer.from(computedHash), Buffer.from(hashValue));
}

// Encrypt object (for storing JSON securely)
export function encryptObject<T>(obj: T): string {
  return encrypt(JSON.stringify(obj));
}

// Decrypt object
export function decryptObject<T>(encryptedData: string): T {
  return JSON.parse(decrypt(encryptedData));
}