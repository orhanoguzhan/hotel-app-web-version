import { Request, Response } from 'express';
export declare const getCompanies: (req: Request, res: Response) => Promise<void>;
export declare const getCompany: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const createCompany: (req: Request, res: Response) => Promise<void>;
export declare const updateCompany: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const deleteCompany: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const getRequests: (req: Request, res: Response) => Promise<void>;
export declare const createRequest: (req: Request, res: Response) => Promise<void>;
export declare const updateRequestStatus: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const assignCompany: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const deleteRequest: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const getRequestsByRoom: (req: Request, res: Response) => Promise<void>;
//# sourceMappingURL=taxi.d.ts.map