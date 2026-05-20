import { Request, Response } from 'express';
export declare const listReservations: (req: Request, res: Response) => Promise<void>;
export declare const createReservation: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const updateReservation: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const deleteReservation: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
//# sourceMappingURL=reservations.d.ts.map