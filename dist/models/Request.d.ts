export interface ServiceRequest {
    id: string;
    user_id: string | null;
    service_id: string;
    room_code: string;
    status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
    priority: 'low' | 'medium' | 'high';
    description: string;
    created_at: Date;
    updated_at: Date;
}
export declare class RequestModel {
    static create(requestData: Omit<ServiceRequest, 'id' | 'created_at' | 'updated_at'>): Promise<ServiceRequest>;
    static getAll(): Promise<ServiceRequest[]>;
    static getByUserId(userId: string): Promise<ServiceRequest[]>;
    static getByRoomCode(roomCode: string): Promise<ServiceRequest[]>;
    static getById(id: string): Promise<ServiceRequest | null>;
    static getAllWithServiceName(): Promise<any[]>;
    static delete(id: string): Promise<boolean>;
    static updateStatus(id: string, status: string, extraFields?: {
        assigned_to?: string | null;
        completed_by?: string | null;
    }): Promise<ServiceRequest>;
}
//# sourceMappingURL=Request.d.ts.map