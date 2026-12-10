export declare function encrypt(plaintext: string): string;
export declare function decrypt(encryptedData: string): string;
export declare function hash(data: string): string;
export declare function generateToken(length?: number): string;
export declare function verifyHash(data: string, hashValue: string): boolean;
export declare function encryptObject<T>(obj: T): string;
export declare function decryptObject<T>(encryptedData: string): T;
//# sourceMappingURL=encryption.d.ts.map