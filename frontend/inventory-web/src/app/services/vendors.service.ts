import { Injectable } from '@angular/core';
import { ApiService } from './api.service';

export interface VendorDto { id: number; name: string; phone?: string; email?: string; address?: string; isActive: boolean; }
export interface PagedResult<T> { items: T[]; totalCount: number; }
export interface CreateVendorRequest { name: string; phone?: string; email?: string; address?: string; }
export interface UpdateVendorRequest extends CreateVendorRequest { isActive: boolean; }

@Injectable({ providedIn: 'root' })
export class VendorsService {
	constructor(private api: ApiService) {}

	search(query: string | undefined, page = 1, pageSize = 20) {
		return this.api.get<PagedResult<VendorDto>>('/vendors', { query, page, pageSize });
	}

	get(id: number) { return this.api.get<VendorDto>(`/vendors/${id}`); }
	create(body: CreateVendorRequest) { return this.api.post<VendorDto>('/vendors', body); }
	update(id: number, body: UpdateVendorRequest) { return this.api.put<VendorDto>(`/vendors/${id}`, body); }
	remove(id: number) { return this.api.delete(`/vendors/${id}`); }
}
