import { Request, Response } from 'express';
export interface User {
    id: string;
    email: string;
    password_hash: string;
    first_name: string;
    last_name: string;
    role: 'admin' | 'staff' | 'guest';
    department?: string;
    room_code?: string;
    is_active: boolean;
    created_at: string;
    updated_at: string;
}
export declare const getUsers: (req: Request, res: Response) => Promise<void>;
export declare const getUserById: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const createUser: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const updateUser: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const deleteUser: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const changePassword: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const getStaffUsers: (req: Request, res: Response) => Promise<void>;
export declare const getStaffTracking: (req: Request, res: Response) => Promise<void>;
//# sourceMappingURL=users.d.ts.map