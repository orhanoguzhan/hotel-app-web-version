import { Request, Response } from 'express';
export declare const getStats: (req: Request, res: Response) => Promise<void>;
export declare const getTables: (req: Request, res: Response) => Promise<void>;
export declare const getTableSchema: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const getTableData: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const createRecord: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const updateRecord: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const deleteRecord: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const executeQuery: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const getRecentActivities: (req: Request, res: Response) => Promise<void>;
//# sourceMappingURL=admin.d.ts.map