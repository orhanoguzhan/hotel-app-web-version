import { Request, Response } from 'express';
export declare const syncController: {
    getRoomStatuses(req: Request, res: Response): Promise<void>;
    getGuestDetail(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    getGuests(req: Request, res: Response): Promise<void>;
    syncRooms(req: Request, res: Response): Promise<void>;
    getSyncStatus(req: Request, res: Response): Promise<void>;
    testConnection(req: Request, res: Response): Promise<void>;
    reconnect(req: Request, res: Response): Promise<void>;
};
//# sourceMappingURL=sync.d.ts.map