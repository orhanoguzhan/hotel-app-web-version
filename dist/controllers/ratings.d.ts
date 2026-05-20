import { Request, Response } from 'express';
export declare const submitRating: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const getStaffRatings: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const getRatingSummary: (_req: Request, res: Response) => Promise<void>;
export declare const getRequestRating: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
//# sourceMappingURL=ratings.d.ts.map