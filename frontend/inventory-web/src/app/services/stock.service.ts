import { Injectable } from '@angular/core';
import { ApiService } from './api.service';

export interface PurchaseStockRequest {
  productId: number;
  vendorId: number;
  quantity: number;
  unitCost: number;
  date?: string;
  reference?: string;
}

export interface AdjustStockRequest {
  productId: number;
  quantityChange: number;
  reason: string;
  date?: string;
}

export interface StockTransactionDto {
  id: number;
  productId: number;
  productName: string;
  transactionDate: string;
  type: number;
  quantityChange: number;
  reference?: string;
}

export interface PagedResult<T> {
  items: T[];
  totalCount: number;
}

@Injectable({ providedIn: 'root' })
export class StockService {
  constructor(private api: ApiService) {}

  purchaseStock(request: PurchaseStockRequest) {
    return this.api.post('/stock/purchase', request);
  }

  adjustStock(request: AdjustStockRequest) {
    return this.api.post('/stock/adjust', request);
  }

  getTransactions(productId?: number, page = 1, pageSize = 20) {
    return this.api.get<PagedResult<StockTransactionDto>>('/stock/transactions', { productId, page, pageSize });
  }
}
