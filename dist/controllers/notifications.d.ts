import { Request, Response } from 'express';
export declare const getNotificationSummary: (_req: Request, res: Response) => Promise<void>;
export declare const getUserNotifications: (req: Request, res: Response) => Promise<void>;
export declare const getUnreadCount: (req: Request, res: Response) => Promise<void>;
export declare const markAsRead: (req: Request, res: Response) => Promise<void>;
export declare const markAllAsRead: (req: Request, res: Response) => Promise<void>;
export declare const createNotification: (userId: string, type: string, title: string, body: string) => Promise<void>;
export declare const createGuestNotification: (roomCode: string, type: string, title: string, body: string, relatedEntityType?: string, relatedEntityId?: string, staffId?: string, staffName?: string) => Promise<void>;
export declare const getGuestNotifications: (req: Request, res: Response) => Promise<void>;
export declare const markGuestNotificationRead: (req: Request, res: Response) => Promise<void>;
export declare const markAllGuestNotificationsRead: (req: Request, res: Response) => Promise<void>;
export declare const registerDeviceToken: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const unregisterDeviceToken: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
//# sourceMappingURL=notifications.d.ts.map