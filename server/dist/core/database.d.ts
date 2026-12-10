import { PrismaClient } from '@prisma/client';
export declare const prisma: any;
export declare function withTransaction<T>(callback: (prisma: PrismaClient) => Promise<T>): Promise<T>;
export declare function healthCheck(): Promise<boolean>;
export default prisma;
//# sourceMappingURL=database.d.ts.map