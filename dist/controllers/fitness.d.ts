import { Request, Response } from 'express';
export declare const getEquipment: (req: Request, res: Response) => Promise<void>;
export declare const getClasses: (req: Request, res: Response) => Promise<void>;
export declare const getCapacity: (req: Request, res: Response) => Promise<void>;
export declare const reserveClass: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const getUserReservations: (req: Request, res: Response) => Promise<void>;
export declare const createCategory: (req: Request, res: Response) => Promise<void>;
export declare const updateCategory: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const deleteCategory: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const createClass: (req: Request, res: Response) => Promise<void>;
export declare const updateClass: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const deleteClass: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const getAllReservations: (req: Request, res: Response) => Promise<void>;
export declare const getFitnessAccounting: (req: Request, res: Response) => Promise<void>;
//# sourceMappingURL=fitness.d.ts.map