import { Request, Response } from 'express';
export declare const getFaults: (req: Request, res: Response) => Promise<void>;
export declare const getFaultById: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const createFault: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const updateFault: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const updateFaultStatus: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const deleteFault: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const getCategories: (req: Request, res: Response) => Promise<void>;
export declare const getStatistics: (req: Request, res: Response) => Promise<void>;
export declare const getFaultLogs: (req: Request, res: Response) => Promise<void>;
export declare const getFaultsByRoom: (req: Request, res: Response) => Promise<void>;
//# sourceMappingURL=faults.d.ts.map