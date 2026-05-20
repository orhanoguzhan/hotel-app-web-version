export interface FaultRequest {
    id: number;
    room_id: string;
    category: string;
    priority: string;
    description: string;
    photo_url?: string;
    status: string;
    assigned_to?: string;
    completed_by?: string;
    created_at: Date;
    updated_at: Date;
}
export interface FaultCategory {
    id: string;
    name: string;
    icon: string;
    description?: string;
    is_active: boolean;
}
export interface FaultStatistics {
    total: number;
    by_status: {
        status: string;
        count: number;
    }[];
    by_category: {
        category: string;
        count: number;
    }[];
    by_priority: {
        priority: string;
        count: number;
    }[];
}
export declare class FaultModel {
    static create(data: {
        room_id: string;
        category: string;
        priority: string;
        description: string;
        photo_url?: string;
        status?: string;
        assigned_to?: string;
    }): Promise<FaultRequest>;
    static findAll(filters?: {
        status?: string;
        room_id?: string;
        category?: string;
    }): Promise<any[]>;
    static findById(id: number): Promise<any | null>;
    static updateStatus(id: number, status: string, completed_by?: string): Promise<FaultRequest | null>;
    static update(id: number, data: {
        room_id?: string;
        category?: string;
        priority?: string;
        description?: string;
        photo_url?: string;
        status?: string;
        assigned_to?: string | null;
        completed_by?: string | null;
    }): Promise<FaultRequest | null>;
    static delete(id: number): Promise<boolean>;
    static getCategories(): Promise<FaultCategory[]>;
    static getStatistics(): Promise<FaultStatistics>;
    static getByRoomId(room_id: string): Promise<any[]>;
}
//# sourceMappingURL=Fault.d.ts.map