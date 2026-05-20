export interface EquipmentCategory {
    id: string;
    title: string;
    icon: string;
    color: string;
    items: string[];
    display_order: number;
    is_active: boolean;
}
export interface FitnessClass {
    id: string;
    name: string;
    instructor: string;
    schedule: string;
    duration: number;
    max_capacity: number;
    day_pattern: string;
    icon: string;
    level: string;
    is_active: boolean;
}
export interface CapacityItem {
    id: string;
    hour: string;
    level: 'low' | 'medium' | 'high';
    count: number;
    max_capacity: number;
}
export interface ClassReservation {
    id: string;
    user_id: string;
    class_id: string;
    notes: string;
    status: 'confirmed' | 'cancelled' | 'completed';
    created_at: Date;
}
export interface FitnessSettings {
    open_time: string;
    close_time: string;
    max_capacity: number;
}
export declare class FitnessModel {
    static getEquipmentCategories(): Promise<EquipmentCategory[]>;
    static getOperatingHours(): Promise<FitnessSettings>;
    static getClasses(): Promise<FitnessClass[]>;
    static getCapacity(): Promise<CapacityItem[]>;
    static createReservation(data: {
        user_id?: string;
        class_id: string;
        notes: string;
        room_code?: string | null;
        guest_name?: string | null;
    }): Promise<ClassReservation>;
    static getUserReservations(user_id: string): Promise<ClassReservation[]>;
    static updateCapacity(hour: string, count: number): Promise<void>;
    static createCategory(data: Omit<EquipmentCategory, 'id'>): Promise<EquipmentCategory>;
    static updateCategory(id: string, data: Partial<Omit<EquipmentCategory, 'id'>>): Promise<EquipmentCategory | null>;
    static deleteCategory(id: string): Promise<boolean>;
    static createClass(data: Omit<FitnessClass, 'id'>): Promise<FitnessClass>;
    static updateClass(id: string, data: Partial<Omit<FitnessClass, 'id'>>): Promise<FitnessClass | null>;
    static deleteClass(id: string): Promise<boolean>;
    static getAllReservations(): Promise<any[]>;
    static getAccounting(startDate?: string, endDate?: string): Promise<any>;
}
//# sourceMappingURL=Fitness.d.ts.map