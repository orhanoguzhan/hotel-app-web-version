export interface Service {
    id: string;
    name: string;
    category: string;
    description: string;
    icon: string;
    available: boolean;
    created_at: Date;
}
export declare class ServiceModel {
    static getAll(): Promise<Service[]>;
    static getByCategory(category: string): Promise<Service[]>;
    static getById(id: string): Promise<Service | null>;
    static update(id: string, data: Partial<Omit<Service, 'id' | 'created_at'>>): Promise<Service | null>;
    static delete(id: string): Promise<boolean>;
    static create(serviceData: Omit<Service, 'id' | 'created_at'>): Promise<Service>;
}
//# sourceMappingURL=Service.d.ts.map