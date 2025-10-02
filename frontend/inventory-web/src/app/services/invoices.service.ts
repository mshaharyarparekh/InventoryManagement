import { Injectable } from '@angular/core';
import { ApiService } from './api.service';

export interface InvoiceItemRequest { productId: number; quantity: number; unitPrice: number; lineDiscount: number; }
export type TaxType = 0 | 1 | 2; // None=0, GST=1, VAT=2
export interface CreateInvoiceRequest { customerId?: number; discountAmount: number; taxType: TaxType; taxRatePercent: number; items: InvoiceItemRequest[]; invoiceDate?: string; amountPaid?: number; }
export interface InvoiceItemDto { id: number; productId: number; productName: string; quantity: number; unitPrice: number; lineDiscount: number; lineTotal: number; }
export interface InvoiceDto { id: number; invoiceNumber: string; invoiceDate: string; customerId?: number; customerName?: string; subtotal: number; discountAmount: number; taxType: TaxType; taxRatePercent: number; taxAmount: number; totalAmount: number; amountPaid: number; isPaid: boolean; items: InvoiceItemDto[]; }
export interface PagedResult<T> { items: T[]; totalCount: number; }

@Injectable({ providedIn: 'root' })
export class InvoicesService {
	constructor(private api: ApiService) {}

	search(query: string | undefined, page = 1, pageSize = 20) {
		return this.api.get<PagedResult<InvoiceDto>>('/invoices', { query, page, pageSize });
	}

	get(id: number) { return this.api.get<InvoiceDto>(`/invoices/${id}`); }
	create(body: CreateInvoiceRequest) { return this.api.post<InvoiceDto>('/invoices', body); }
	downloadPdf(id: number) { return this.api.getBlob(`/invoices/${id}/pdf`); }
}
