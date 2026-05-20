export interface TaxiCompany {
    id: string;
    name: string;
    phone: string;
    driver_name: string | null;
    plate_number: string | null;
    vehicle_model: string | null;
    is_available: boolean;
    notes: string | null;
    created_at: Date;
}
export interface TaxiRequest {
    id: string;
    user_id: string | null;
    room_code: string;
    guest_name: string | null;
    phone: string | null;
    taxi_company_id: string | null;
    pickup_location: string;
    destination: string | null;
    pickup_time: Date;
    status: string;
    notes: string | null;
    created_at: Date;
    company_name?: string;
    company_phone?: string;
}
export declare class TaxiModel {
    static getAllCompanies(): Promise<TaxiCompany[]>;
    static getCompanyById(id: string): Promise<TaxiCompany | null>;
    static createCompany(data: Omit<TaxiCompany, 'id' | 'created_at'>): Promise<TaxiCompany>;
    static updateCompany(id: string, data: Partial<Omit<TaxiCompany, 'id' | 'created_at'>>): Promise<TaxiCompany | null>;
    static deleteCompany(id: string): Promise<boolean>;
    static getAllRequests(): Promise<any[]>;
    static createRequest(data: {
        user_id?: string;
        room_code: string;
        guest_name?: string;
        phone?: string;
        pickup_location?: string;
        destination?: string;
        notes?: string;
    }): Promise<TaxiRequest>;
    static updateRequestStatus(id: string, status: string): Promise<TaxiRequest | null>;
    static assignCompany(requestId: string, companyId: string): Promise<TaxiRequest | null>;
    static deleteRequest(id: string): Promise<boolean>;
    static getRequestsByRoom(roomCode: string): Promise<any[]>;
}
//# sourceMappingURL=Taxi.d.ts.map