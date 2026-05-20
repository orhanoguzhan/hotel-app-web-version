export interface User {
    id: string;
    username?: string;
    email: string;
    password_hash: string;
    first_name: string;
    last_name: string;
    role: 'guest' | 'staff' | 'admin';
    room_code?: string;
    department?: string;
    is_active: boolean;
    created_at: Date;
    updated_at: Date;
}
export declare class UserModel {
    static create(userData: Partial<User>): Promise<User>;
    static findByUsername(username: string): Promise<User | null>;
    static findByEmail(email: string): Promise<User | null>;
    static findById(id: string): Promise<User | null>;
    static verifyPassword(plainPassword: string, hashedPassword: string): Promise<boolean>;
    static update(id: string, updates: Partial<User>): Promise<User>;
}
//# sourceMappingURL=User.d.ts.map