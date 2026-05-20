import { Request, Response } from 'express';
export interface Event {
    id: string;
    title: string;
    description: string;
    location: string;
    start_time: string;
    end_time: string;
    date: string;
    icon: string;
    category: string;
    is_active: boolean;
    created_at: string;
}
export declare const getEvents: (req: Request, res: Response) => Promise<void>;
export declare const createEvent: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const updateEvent: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const deleteEvent: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
//# sourceMappingURL=events.d.ts.map