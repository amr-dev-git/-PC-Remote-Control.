"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.encrypt = encrypt;
exports.decrypt = decrypt;
exports.hash = hash;
exports.generateToken = generateToken;
exports.verifyHash = verifyHash;
exports.encryptObject = encryptObject;
exports.decryptObject = decryptObject;
const crypto_1 = __importDefault(require("crypto"));
const config_1 = require("./config");
const ALGORITHM = 'aes-256-gcm';
const IV_LENGTH = 16; // 128 bits
const AUTH_TAG_LENGTH = 16; // 128 bits
const KEY_LENGTH = 32; // 256 bits
// Derive key from config encryption key using PBKDF2
function deriveKey(password, salt) {
    return crypto_1.default.pbkdf2Sync(password, salt, 100000, KEY_LENGTH, 'sha256');
}
function encrypt(plaintext) {
    try {
        const salt = crypto_1.default.randomBytes(16);
        const iv = crypto_1.default.randomBytes(IV_LENGTH);
        const key = deriveKey(config_1.config.encryption.key, salt);
        const cipher = crypto_1.default.createCipheriv(ALGORITHM, key, iv, {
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
    }
    catch (error) {
        throw new Error(`Encryption failed: ${error}`);
    }
}
function decrypt(encryptedData) {
    try {
        const combined = Buffer.from(encryptedData, 'base64');
        // Extract components
        const salt = combined.subarray(0, 16);
        const iv = combined.subarray(16, 16 + IV_LENGTH);
        const authTag = combined.subarray(16 + IV_LENGTH, 16 + IV_LENGTH + AUTH_TAG_LENGTH);
        const ciphertext = combined.subarray(16 + IV_LENGTH + AUTH_TAG_LENGTH);
        const key = deriveKey(config_1.config.encryption.key, salt);
        const decipher = crypto_1.default.createDecipheriv(ALGORITHM, key, iv, {
            authTagLength: AUTH_TAG_LENGTH,
        });
        decipher.setAuthTag(authTag);
        const plaintext = Buffer.concat([
            decipher.update(ciphertext),
            decipher.final(),
        ]);
        return plaintext.toString('utf8');
    }
    catch (error) {
        throw new Error(`Decryption failed: ${error}`);
    }
}
// Hash for API keys, passwords (one-way)
function hash(data) {
    return crypto_1.default.createHash('sha256').update(data).digest('hex');
}
// Generate secure random token
function generateToken(length = 32) {
    return crypto_1.default.randomBytes(length).toString('hex');
}
// Verify hash
function verifyHash(data, hashValue) {
    const computedHash = hash(data);
    return crypto_1.default.timingSafeEqual(Buffer.from(computedHash), Buffer.from(hashValue));
}
// Encrypt object (for storing JSON securely)
function encryptObject(obj) {
    return encrypt(JSON.stringify(obj));
}
// Decrypt object
function decryptObject(encryptedData) {
    return JSON.parse(decrypt(encryptedData));
}
