export declare const SyncModel: {
    getRoomStatuses(): Promise<any[]>;
    getGuests(search?: string): Promise<any[]>;
    getGuestDetail(_tcNo: string): Promise<any | null>;
    syncRoomsToPostgres(): Promise<{
        count: number;
        changed: boolean;
    }>;
    getLastSyncTime(): Promise<string | null>;
    testConnection(): Promise<boolean>;
};
//# sourceMappingURL=Sync.d.ts.map