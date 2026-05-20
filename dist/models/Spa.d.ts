export interface SpaPackage {
    id: string;
    name: string;
    duration: string;
    price: number;
    description: string;
    icon: string;
    display_order: number;
    pricing_type?: string;
    is_active: boolean;
}
export interface SpaTherapist {
    id: string;
    name: string;
    specialty: string;
    experience: string;
    is_active: boolean;
}
export interface SpaReservation {
    id: string;
    user_id?: string;
    package_id: string;
    therapist_id?: string;
    reservation_time: string;
    notes: string;
    room_code?: string;
    guest_name?: string;
    status: 'confirmed' | 'cancelled' | 'completed';
    created_at: Date;
}
export interface SpaSettings {
    id: string;
    open_days: string[];
    open_time: string;
    close_time: string;
}
export interface SpaAvailability {
    time: string;
    available: boolean;
    available_therapists: {
        id: string;
        name: string;
    }[];
}
export declare class SpaModel {
    static getPackages(all?: boolean): Promise<SpaPackage[]>;
    static getPackageById(id: string): Promise<SpaPackage | null>;
    static getTherapists(): Promise<SpaTherapist[]>;
    static createReservation(data: {
        user_id?: string;
        package_id: string;
        therapist_id?: string;
        reservation_time: string;
        notes: string;
        room_code?: string | null;
        guest_name?: string | null;
    }): Promise<SpaReservation>;
    static getUserReservations(user_id: string): Promise<SpaReservation[]>;
    static cancelReservation(id: string, user_id: string): Promise<boolean>;
    static getSettings(): Promise<SpaSettings | null>;
    static updateSettings(data: {
        open_days?: string[];
        open_time?: string;
        close_time?: string;
    }): Promise<SpaSettings | null>;
    static getAvailability(date: string, packageId?: string, therapistId?: string): Promise<SpaAvailability[]>;
    static createPackage(data: {
        name: string;
        duration: string;
        price: number;
        description: string;
        icon: string;
        display_order: number;
        pricing_type?: string;
        is_active: boolean;
    }): Promise<SpaPackage>;
    static updatePackage(id: string, data: Partial<{
        name: string;
        duration: string;
        price: number;
        description: string;
        icon: string;
        display_order: number;
        pricing_type: string;
        is_active: boolean;
    }>): Promise<SpaPackage | null>;
    static deletePackage(id: string): Promise<boolean>;
    static createTherapist(data: {
        name: string;
        specialty: string;
        experience: string;
        is_active: boolean;
    }): Promise<SpaTherapist>;
    static updateTherapist(id: string, data: Partial<{
        name: string;
        specialty: string;
        experience: string;
        is_active: boolean;
    }>): Promise<SpaTherapist | null>;
    static deleteTherapist(id: string): Promise<boolean>;
    static getAllReservations(): Promise<any[]>;
    static updateReservationStatus(id: string, status: string): Promise<SpaReservation | null>;
    static deleteReservation(id: string): Promise<boolean>;
    static getAccounting(startDate?: string, endDate?: string): Promise<any>;
}
//# sourceMappingURL=Spa.d.ts.map