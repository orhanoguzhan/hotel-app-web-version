export interface HotelSetting {
    id: string;
    key: string;
    value: string | null;
    type: string;
    category: string;
    label: string | null;
    description: string | null;
    updated_at: Date;
}
export declare class SettingsModel {
    static getAll(): Promise<HotelSetting[]>;
    static getByKey(key: string): Promise<HotelSetting | null>;
    static update(key: string, value: string): Promise<HotelSetting | null>;
    static bulkUpdate(entries: {
        key: string;
        value: string;
    }[]): Promise<boolean>;
    static getCategories(): Promise<string[]>;
}
//# sourceMappingURL=Settings.d.ts.map