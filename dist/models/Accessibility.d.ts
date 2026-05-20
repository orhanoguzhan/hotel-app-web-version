export interface RoomFeature {
    id: string;
    icon: string;
    title: string;
    description: string;
    color: string;
    display_order: number;
    is_active: boolean;
}
export interface MapItem {
    id: string;
    icon: string;
    title: string;
    description: string;
    color: string;
    location: string;
    display_order: number;
    is_active: boolean;
}
export interface AccessibilityService {
    id: string;
    name: string;
    icon: string;
    description?: string;
    is_available: boolean;
}
export interface AccessibilityRequest {
    id: string;
    user_id?: string;
    room_code: string;
    guest_name?: string;
    service_id: string;
    notes: string;
    status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
    created_at: Date;
}
export interface AccessibilityGuide {
    id: string;
    title: string;
    content: string;
    category: string;
    icon: string;
    display_order: number;
    is_active: boolean;
}
export declare class AccessibilityModel {
    static getRoomFeatures(): Promise<RoomFeature[]>;
    static getMapItems(): Promise<MapItem[]>;
    static getServices(): Promise<AccessibilityService[]>;
    static createRequest(data: {
        user_id?: string;
        room_code: string;
        guest_name?: string;
        service_id: string;
        notes: string;
    }): Promise<AccessibilityRequest>;
    static getRequestsByRoom(room_code: string): Promise<AccessibilityRequest[]>;
    static updateRequestStatus(id: string, status: 'pending' | 'in_progress' | 'completed' | 'cancelled'): Promise<AccessibilityRequest | null>;
    static getGuides(): Promise<AccessibilityGuide[]>;
    static getGuideById(id: string): Promise<AccessibilityGuide | null>;
    static createFeature(data: {
        icon: string;
        title: string;
        description: string;
        color: string;
        display_order: number;
    }): Promise<RoomFeature>;
    static updateFeature(id: string, data: Partial<Omit<RoomFeature, 'id'>>): Promise<RoomFeature | null>;
    static deleteFeature(id: string): Promise<boolean>;
    static createAdminService(data: {
        name: string;
        icon: string;
        description: string;
    }): Promise<AccessibilityService>;
    static updateAdminService(id: string, data: Partial<Omit<AccessibilityService, 'id'>>): Promise<AccessibilityService | null>;
    static deleteAdminService(id: string): Promise<boolean>;
    static createGuide(data: {
        title: string;
        content: string;
        category: string;
        icon: string;
        display_order: number;
    }): Promise<AccessibilityGuide>;
    static updateGuide(id: string, data: Partial<Omit<AccessibilityGuide, 'id'>>): Promise<AccessibilityGuide | null>;
    static deleteGuide(id: string): Promise<boolean>;
    static getAllRequests(): Promise<any[]>;
    static deleteRequest(id: string): Promise<boolean>;
}
//# sourceMappingURL=Accessibility.d.ts.map