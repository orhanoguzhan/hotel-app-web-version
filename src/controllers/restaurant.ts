import { Request, Response } from 'express';
import { RestaurantModel } from '../models/Restaurant';

// Get all restaurants (admin: includes inactive)
export const getRestaurants = async (req: Request, res: Response) => {
  try {
    const all = req.query.all === 'true';
    const restaurants = await RestaurantModel.getAll(all);
    res.json({ data: restaurants });
  } catch (error: any) {
    console.error('Get restaurants error:', error);
    res.status(500).json({ error: 'Failed to get restaurants' });
  }
};

// Get full menu (optionally filtered by restaurant)
export const getMenu = async (req: Request, res: Response) => {
  try {
    const restaurantId = req.query.restaurant_id as string | undefined;
    const all = req.query.all === 'true';
    const menuItems = await RestaurantModel.getMenuItems(undefined, restaurantId, all);
    const categories = await RestaurantModel.getMenuCategories(restaurantId, all);

    // Group items by category
    const menu = categories.map(category => ({
      ...category,
      items: menuItems.filter(item => item.category_id === category.id)
    }));

    res.json({ data: menu });
  } catch (error: any) {
    console.error('Get menu error:', error);
    res.status(500).json({ error: 'Failed to get menu' });
  }
};

// Get menu by category
export const getMenuByCategory = async (req: Request, res: Response) => {
  try {
    const { categoryId } = req.params;
    const all = req.query.all === 'true';
    const menuItems = await RestaurantModel.getMenuItems(categoryId, undefined, all);
    res.json({ data: menuItems });
  } catch (error: any) {
    console.error('Get menu by category error:', error);
    res.status(500).json({ error: 'Failed to get menu category' });
  }
};

// Create reservation
export const createReservation = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const { restaurant_id, guests, reservation_time, notes, payment_method, items, room_code, guest_name } = req.body;

    if (!restaurant_id || !guests || !reservation_time) {
      return res.status(400).json({ error: 'Restaurant ID, guests, and reservation time are required' });
    }

    const reservation = await RestaurantModel.createReservation({
      user_id: userId,
      restaurant_id,
      guests,
      reservation_time,
      notes,
      payment_method,
      items,
      room_code,
      guest_name,
    });

    // Fetch full reservation with items
    const fullReservation = await RestaurantModel.getReservationById(reservation.id);

    res.json({
      success: true,
      message: 'Reservation created successfully',
      data: fullReservation,
    });
  } catch (error: any) {
    console.error('Create reservation error:', error);
    res.status(500).json({ error: 'Failed to create reservation' });
  }
};

// Get single reservation by ID
export const getReservation = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const reservation = await RestaurantModel.getReservationById(id);
    if (!reservation) {
      return res.status(404).json({ error: 'Reservation not found' });
    }
    res.json({ data: reservation });
  } catch (error: any) {
    console.error('Get reservation error:', error);
    res.status(500).json({ error: 'Failed to get reservation' });
  }
};

// Get user reservations
export const getUserReservations = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const reservations = await RestaurantModel.getUserReservations(userId);
    res.json({ data: reservations });
  } catch (error: any) {
    console.error('Get user reservations error:', error);
    res.status(500).json({ error: 'Failed to get reservations' });
  }
};

// Admin: Add menu item
export const addMenuItem = async (req: Request, res: Response) => {
  try {
    const { category_id, name, description, price, image_url, is_vegetarian, is_vegan, is_gluten_free, allergens } = req.body;

    if (!category_id || !name || !description || price === undefined) {
      return res.status(400).json({ error: 'Category ID, name, description, and price are required' });
    }

    const menuItem = await RestaurantModel.createMenuItem({
      category_id,
      name,
      description,
      price,
      image_url,
      is_vegetarian: is_vegetarian || false,
      is_vegan: is_vegan || false,
      is_gluten_free: is_gluten_free || false,
      allergens: allergens || [],
    });

    res.json({
      success: true,
      message: 'Menu item created successfully',
      data: menuItem,
    });
  } catch (error: any) {
    console.error('Create menu item error:', error);
    res.status(500).json({ error: 'Failed to create menu item' });
  }
};

// Admin: Update menu item
export const updateMenuItem = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const updated = await RestaurantModel.updateMenuItem(id, updates);
    if (!updated) {
      return res.status(404).json({ error: 'Menu item not found' });
    }

    res.json({ success: true, data: updated });
  } catch (error: any) {
    console.error('Update menu item error:', error);
    res.status(500).json({ error: 'Failed to update menu item' });
  }
};

// Admin: Delete menu item
export const deleteMenuItem = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const deleted = await RestaurantModel.deleteMenuItem(id);
    if (!deleted) {
      return res.status(404).json({ error: 'Menu item not found' });
    }

    res.json({ success: true, message: 'Menu item deleted successfully' });
  } catch (error: any) {
    console.error('Delete menu item error:', error);
    res.status(500).json({ error: 'Failed to delete menu item' });
  }
};

// Admin: Create restaurant
export const addRestaurant = async (req: Request, res: Response) => {
  try {
    const { name, type, description, icon, hours, location, open_time, close_time, open_days, payment_cash, payment_card } = req.body;
    if (!name || !type) {
      return res.status(400).json({ error: 'Name and type are required' });
    }
    const restaurant = await RestaurantModel.createRestaurant({ name, type, description, icon, hours, location, open_time, close_time, open_days, payment_cash, payment_card });
    res.json({ success: true, data: restaurant });
  } catch (error: any) {
    console.error('Create restaurant error:', error);
    res.status(500).json({ error: 'Failed to create restaurant' });
  }
};

// Admin: Update restaurant
export const editRestaurant = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const updated = await RestaurantModel.updateRestaurant(id, req.body);
    if (!updated) return res.status(404).json({ error: 'Restaurant not found' });
    res.json({ success: true, data: updated });
  } catch (error: any) {
    console.error('Update restaurant error:', error);
    res.status(500).json({ error: 'Failed to update restaurant' });
  }
};

// Admin: Get all reservations
export const getAllReservations = async (req: Request, res: Response) => {
  try {
    const reservations = await RestaurantModel.getAllReservations();
    res.json({ data: reservations });
  } catch (error: any) {
    console.error('Get all reservations error:', error);
    res.status(500).json({ error: 'Failed to get reservations' });
  }
};

// Admin: Delete restaurant
export const removeRestaurant = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const deleted = await RestaurantModel.deleteRestaurant(id);
    if (!deleted) return res.status(404).json({ error: 'Restaurant not found' });
    res.json({ success: true, message: 'Restaurant deleted successfully' });
  } catch (error: any) {
    console.error('Delete restaurant error:', error);
    res.status(500).json({ error: 'Failed to delete restaurant' });
  }
};

// Admin: Delete reservation
export const deleteReservation = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const deleted = await RestaurantModel.deleteReservation(id);
    if (!deleted) return res.status(404).json({ error: 'Reservation not found' });
    res.json({ success: true, message: 'Reservation deleted successfully' });
  } catch (error: any) {
    console.error('Delete reservation error:', error);
    res.status(500).json({ error: 'Failed to delete reservation' });
  }
};

// Admin: Add category
export const addCategory = async (req: Request, res: Response) => {
  try {
    const { restaurant_id, name, description, icon } = req.body;
    if (!restaurant_id || !name) {
      return res.status(400).json({ error: 'Restaurant ID and name are required' });
    }
    const cat = await RestaurantModel.createCategory({ restaurant_id, name, description, icon });
    res.json({ success: true, data: cat });
  } catch (error: any) {
    console.error('Create category error:', error);
    res.status(500).json({ error: 'Failed to create category' });
  }
};

// Admin: Update category
export const editCategory = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const updated = await RestaurantModel.updateCategory(id, req.body);
    if (!updated) return res.status(404).json({ error: 'Category not found' });
    res.json({ success: true, data: updated });
  } catch (error: any) {
    console.error('Update category error:', error);
    res.status(500).json({ error: 'Failed to update category' });
  }
};

// Admin: Delete category
export const removeCategory = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const deleted = await RestaurantModel.deleteCategory(id);
    if (!deleted) return res.status(404).json({ error: 'Category not found' });
    res.json({ success: true, message: 'Category deleted successfully' });
  } catch (error: any) {
    console.error('Delete category error:', error);
    res.status(500).json({ error: 'Failed to delete category' });
  }
};

// Admin: Restaurant accounting
export const getRestaurantAccounting = async (req: Request, res: Response) => {
  try {
    const { start_date, end_date } = req.query;
    const accounting = await RestaurantModel.getAccounting(
      start_date as string | undefined,
      end_date as string | undefined
    );
    res.json({ data: accounting });
  } catch (error: any) {
    console.error('Get restaurant accounting error:', error);
    res.status(500).json({ error: 'Failed to get accounting data' });
  }
};
