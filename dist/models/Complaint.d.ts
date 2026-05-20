export interface Complaint {
    id: string;
    user_id?: string;
    room_code: string;
    guest_name?: string;
    type: 'complaint' | 'suggestion';
    subject: string;
    message: string;
    status: 'pending' | 'in_progress' | 'resolved' | 'rejected';
    created_at: Date;
    updated_at: Date;
}
export declare class ComplaintModel {
    static createRequest(data: {
        user_id?: string;
        room_code: string;
        guest_name?: string;
        type: string;
        subject: string;
        message: string;
    }): Promise<Complaint>;
    static getRequestsByRoom(room_code: string): Promise<Complaint[]>;
    static getAllRequests(): Promise<any[]>;
    static updateRequestStatus(id: string, status: string): Promise<Complaint | null>;
    static deleteRequest(id: string): Promise<boolean>;
}
//# sourceMappingURL=Complaint.d.ts.map