export interface Restaurant {
    id: string;
    name: string;
    type: string;
    description: string;
    icon: string;
    hours?: string;
    location?: string;
    pricing_type?: string;
    open_time?: string;
    close_time?: string;
    open_days?: string[];
    payment_cash?: boolean;
    payment_card?: boolean;
    is_bar?: boolean;
    is_active: boolean;
    created_at: Date;
    updated_at: Date;
}
export interface MenuCategory {
    id: string;
    name: string;
    description: string;
    icon: string;
    is_active: boolean;
    created_at: Date;
    updated_at: Date;
}
export interface MenuItem {
    id: string;
    category_id: string;
    name: string;
    description: string;
    price: number;
    image_url?: string;
    is_vegetarian: boolean;
    is_vegan: boolean;
    is_gluten_free: boolean;
    allergens: string[];
    is_active: boolean;
    created_at: Date;
    updated_at: Date;
}
export interface Reservation {
    id: string;
    user_id: string;
    restaurant_id: string;
    guests: number;
    reservation_time: Date;
    status: 'pending' | 'confirmed' | 'cancelled';
    notes?: string;
    created_at: Date;
    updated_at: Date;
}
export declare class RestaurantModel {
    static getAll(includeInactive?: boolean): Promise<Restaurant[]>;
    static getById(id: string): Promise<Restaurant | null>;
    static getMenuCategories(restaurantId?: string, includeInactive?: boolean): Promise<MenuCategory[]>;
    static getMenuItems(categoryId?: string, restaurantId?: string, includeInactive?: boolean): Promise<any[]>;
    static createReservation(data: {
        user_id?: string;
        restaurant_id: string;
        guests: number;
        reservation_time: string;
        notes?: string;
        payment_method?: string;
        items?: {
            menu_item_id: string;
            quantity: number;
            price: number;
        }[];
        room_code?: string;
        guest_name?: string;
    }): Promise<Reservation>;
    static getReservationById(id: string): Promise<any | null>;
    static getAllReservations(): Promise<any[]>;
    static getUserReservations(userId: string): Promise<any[]>;
    static updateMenuItem(id: string, data: Partial<MenuItem>): Promise<MenuItem | null>;
    static deleteMenuItem(id: string): Promise<boolean>;
    static createRestaurant(data: Partial<Restaurant>): Promise<Restaurant>;
    static updateRestaurant(id: string, data: Partial<Restaurant>): Promise<Restaurant | null>;
    static deleteRestaurant(id: string): Promise<boolean>;
    static deleteReservation(id: string): Promise<boolean>;
    static createMenuItem(data: Partial<MenuItem>): Promise<MenuItem>;
    static createCategory(data: {
        restaurant_id: string;
        name: string;
        description?: string;
        icon?: string;
    }): Promise<MenuCategory>;
    static updateCategory(id: string, data: Partial<MenuCategory>): Promise<MenuCategory | null>;
    static deleteCategory(id: string): Promise<boolean>;
    static getAccounting(startDate?: string, endDate?: string): Promise<any>;
}
//# sourceMappingURL=Restaurant.d.ts.map