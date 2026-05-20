import { Request, Response } from 'express';
export declare const getServices: (req: Request, res: Response) => Promise<void>;
export declare const createServiceRequest: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const getUserRequests: (req: Request, res: Response) => Promise<void>;
export declare const getRequestsByRoom: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const createService: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const updateService: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const deleteService: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const getAllRequests: (req: Request, res: Response) => Promise<void>;
export declare const deleteRequest: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const deleteGuestRequest: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const updateRequestStatus: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
//# sourceMappingURL=services.d.ts.map