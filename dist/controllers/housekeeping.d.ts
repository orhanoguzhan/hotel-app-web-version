import { Request, Response } from 'express';
export interface HousekeepingTask {
    id: string;
    room_id: string;
    room_number: string;
    task_type: 'cleaning' | 'maintenance' | 'inspection' | 'turndown';
    status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
    priority: 'low' | 'medium' | 'high' | 'urgent';
    assigned_to?: string;
    assigned_staff_name?: string;
    completed_staff_name?: string;
    notes?: string;
    scheduled_date: string;
    completed_at?: string;
    created_at: string;
    updated_at: string;
}
export declare const getHousekeepingTasks: (req: Request, res: Response) => Promise<void>;
export declare const createHousekeepingTask: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const updateHousekeepingTask: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const deleteHousekeepingTask: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const getHousekeepingStats: (req: Request, res: Response) => Promise<void>;
export declare const getHousekeepingLogs: (req: Request, res: Response) => Promise<void>;
//# sourceMappingURL=housekeeping.d.ts.map