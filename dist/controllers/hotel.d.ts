import { Request, Response } from 'express';
export interface HotelStats {
    total_rooms: number;
    occupied_rooms: number;
    available_rooms: number;
    maintenance_rooms: number;
    today_checkins: number;
    today_checkouts: number;
    occupancy_rate: number;
}
export interface Room {
    id: string;
    room_number: string;
    floor: number;
    room_type: string;
    status: 'available' | 'occupied' | 'maintenance' | 'cleaning';
    guest_name?: string;
    checkin_date?: string;
    checkout_date?: string;
}
export declare const getHotelStats: (req: Request, res: Response) => Promise<void>;
export declare const getRooms: (req: Request, res: Response) => Promise<void>;
export declare const updateRoomStatus: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const getDashboardStats: (req: Request, res: Response) => Promise<void>;
export declare const getRoomReservations: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const getRoomByCode: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const createRoom: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const updateRoom: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const deleteRoom: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
//# sourceMappingURL=hotel.d.ts.map