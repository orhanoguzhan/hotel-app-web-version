import { Request, Response } from 'express';
export declare const createRequest: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const getRoomRequests: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const getAllRequests: (req: Request, res: Response) => Promise<void>;
export declare const updateRequestStatus: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const deleteRequest: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
//# sourceMappingURL=complaints.d.ts.map