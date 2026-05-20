import { Request, Response } from 'express';
export declare const getAllSettings: (_req: Request, res: Response) => Promise<void>;
export declare const getSetting: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const updateSetting: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const bulkUpdateSettings: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
//# sourceMappingURL=settings.d.ts.map