import { Injectable } from '@angular/core';
import { ApiService } from './api.service';

export interface ProductDto { id: number; sku: string; name: string; category?: string; unitPrice: number; quantityOnHand: number; reorderLevel: number; isActive: boolean; }
export interface PagedResult<T> { items: T[]; totalCount: number; }
export interface CreateProductRequest { sku: string; name: string; category?: string; unitPrice: number; reorderLevel: number; }
export interface UpdateProductRequest extends CreateProductRequest { isActive: boolean; }

@Injectable({ providedIn: 'root' })
export class ProductsService {
	constructor(private api: ApiService) {}

	search(query: string | undefined, page = 1, pageSize = 20) {
		return this.api.get<PagedResult<ProductDto>>('/products', { query, page, pageSize });
	}

	get(id: number) { return this.api.get<ProductDto>(`/products/${id}`); }
	create(body: CreateProductRequest) { return this.api.post<ProductDto>('/products', body); }
	update(id: number, body: UpdateProductRequest) { return this.api.put<ProductDto>(`/products/${id}`, body); }
	remove(id: number) { return this.api.delete(`/products/${id}`); }
	lowStock() { return this.api.get<ProductDto[]>('/products/low-stock'); }
}
