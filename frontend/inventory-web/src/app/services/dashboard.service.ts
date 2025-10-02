import { Injectable } from '@angular/core';
import { ApiService } from './api.service';

export interface SalesSummaryDto { today: number; thisWeek: number; thisMonth: number; }
export interface TopSellingItemDto { productId: number; productName: string; quantitySold: number; }
export interface DashboardDto { sales: SalesSummaryDto; topSellingItems: TopSellingItemDto[]; pendingPayments: number; }

@Injectable({ providedIn: 'root' })
export class DashboardService {
	constructor(private api: ApiService) {}
	get() { return this.api.get<DashboardDto>('/dashboard'); }
}
