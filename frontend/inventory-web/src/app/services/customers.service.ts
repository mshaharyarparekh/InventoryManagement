import { Injectable } from '@angular/core';
import { ApiService } from './api.service';

export interface CustomerDto { id: number; name: string; phone?: string; email?: string; address?: string; isActive: boolean; }
export interface PagedResult<T> { items: T[]; totalCount: number; }
export interface CreateCustomerRequest { name: string; phone?: string; email?: string; address?: string; }
export interface UpdateCustomerRequest extends CreateCustomerRequest { isActive: boolean; }

@Injectable({ providedIn: 'root' })
export class CustomersService {
	constructor(private api: ApiService) {}

	search(query: string | undefined, page = 1, pageSize = 20) {
		return this.api.get<PagedResult<CustomerDto>>('/customers', { query, page, pageSize });
	}

	get(id: number) { return this.api.get<CustomerDto>(`/customers/${id}`); }
	create(body: CreateCustomerRequest) { return this.api.post<CustomerDto>('/customers', body); }
	update(id: number, body: UpdateCustomerRequest) { return this.api.put<CustomerDto>(`/customers/${id}`, body); }
	remove(id: number) { return this.api.delete(`/customers/${id}`); }
}
