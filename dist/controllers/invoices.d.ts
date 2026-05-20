import { Request, Response } from 'express';
export interface Invoice {
    id: string;
    room_id: string;
    room_number?: string;
    guest_name: string;
    invoice_number: string;
    amount: number;
    tax_amount: number;
    total_amount: number;
    status: 'pending' | 'paid' | 'cancelled' | 'refunded';
    payment_method?: string;
    description?: string;
    created_at: string;
    updated_at: string;
}
export declare const getInvoices: (req: Request, res: Response) => Promise<void>;
export declare const createInvoice: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const updateInvoice: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const deleteInvoice: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const getInvoiceStats: (req: Request, res: Response) => Promise<void>;
//# sourceMappingURL=invoices.d.ts.map