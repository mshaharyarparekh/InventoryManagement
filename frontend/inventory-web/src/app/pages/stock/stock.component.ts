import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { StockService, PurchaseStockRequest, AdjustStockRequest, StockTransactionDto } from '../../services/stock.service';
import { ProductsService, ProductDto } from '../../services/products.service';
import { VendorsService, VendorDto } from '../../services/vendors.service';

@Component({
  selector: 'app-stock',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
  <div class="layout">
    <aside class="sidebar">
      <h2>Inventory</h2>
      <nav>
        <a routerLink="/dashboard">Dashboard</a>
        <a routerLink="/products">Products</a>
        <a routerLink="/customers">Customers</a>
        <a routerLink="/vendors">Vendors</a>
        <a routerLink="/invoices">Invoices</a>
        <a routerLink="/stock" class="active">Stock</a>
      </nav>
    </aside>
    <section class="content">
      <header class="page-header">
        <h1>Stock Management</h1>
        <div class="actions">
          <button class="primary" (click)="togglePurchase()">Purchase Stock</button>
          <button class="secondary" (click)="toggleAdjust()">Adjust Stock</button>
        </div>
      </header>

      <div class="card" *ngIf="showPurchase">
        <form (ngSubmit)="purchaseStock()" #f="ngForm" class="form-grid" novalidate>
          <h3>Purchase Stock from Vendor</h3>
          <div class="form-section">
            <label class="field">
              <span>Product</span>
              <select [(ngModel)]="purchaseReq.productId" name="productId" required aria-label="Product">
                <option [ngValue]="0" disabled>Select a product</option>
                <option *ngFor="let p of products()" [ngValue]="p.id">{{ p.name }} ({{ p.sku }})</option>
              </select>
              <small>Choose the product to purchase</small>
            </label>
            <label class="field">
              <span>Vendor</span>
              <select [(ngModel)]="purchaseReq.vendorId" name="vendorId" required aria-label="Vendor">
                <option [ngValue]="0" disabled>Select a vendor</option>
                <option *ngFor="let v of vendors()" [ngValue]="v.id">{{ v.name }}</option>
              </select>
              <small>Choose the vendor to purchase from</small>
            </label>
          </div>
          <div class="form-section">
            <label class="field">
              <span>Quantity</span>
              <input type="number" min="1" [(ngModel)]="purchaseReq.quantity" name="quantity" required aria-label="Quantity" />
              <small>Number of units to purchase</small>
            </label>
            <label class="field">
              <span>Unit Cost</span>
              <input type="number" min="0" step="0.01" [(ngModel)]="purchaseReq.unitCost" name="unitCost" required aria-label="Unit cost" />
              <small>Cost per unit from vendor</small>
            </label>
          </div>
          <div class="form-section">
            <label class="field">
              <span>Purchase Date</span>
              <input type="date" [(ngModel)]="purchaseReq.date" name="date" aria-label="Purchase date" />
              <small>Leave empty for today</small>
            </label>
            <label class="field">
              <span>Reference</span>
              <input type="text" [(ngModel)]="purchaseReq.reference" name="reference" aria-label="Reference" />
              <small>PO number or reference (optional)</small>
            </label>
          </div>
          <div class="form-actions">
            <button type="submit" class="success" [disabled]="!canPurchase()">Record Purchase</button>
            <button type="button" (click)="togglePurchase()">Cancel</button>
          </div>
        </form>
      </div>

      <div class="card" *ngIf="showAdjust">
        <form (ngSubmit)="adjustStock()" #f="ngForm" class="form-grid" novalidate>
          <h3>Adjust Stock Quantity</h3>
          <div class="form-section">
            <label class="field">
              <span>Product</span>
              <select [(ngModel)]="adjustReq.productId" name="productId" required aria-label="Product">
                <option [ngValue]="0" disabled>Select a product</option>
                <option *ngFor="let p of products()" [ngValue]="p.id">{{ p.name }} ({{ p.sku }}) - Current: {{ p.quantityOnHand }}</option>
              </select>
              <small>Choose the product to adjust</small>
            </label>
          </div>
          <div class="form-section">
            <label class="field">
              <span>Quantity Change</span>
              <input type="number" [(ngModel)]="adjustReq.quantityChange" name="quantityChange" required aria-label="Quantity change" />
              <small>Positive to add stock, negative to remove stock</small>
            </label>
            <label class="field">
              <span>Reason</span>
              <input type="text" [(ngModel)]="adjustReq.reason" name="reason" required aria-label="Reason" />
              <small>Reason for adjustment (e.g., "Damaged items", "Found stock")</small>
            </label>
          </div>
          <div class="form-section">
            <label class="field">
              <span>Adjustment Date</span>
              <input type="date" [(ngModel)]="adjustReq.date" name="date" aria-label="Adjustment date" />
              <small>Leave empty for today</small>
            </label>
          </div>
          <div class="form-actions">
            <button type="submit" class="success" [disabled]="!canAdjust()">Record Adjustment</button>
            <button type="button" (click)="toggleAdjust()">Cancel</button>
          </div>
        </form>
      </div>

      <div class="card">
        <h3>Current Stock Levels</h3>
        <table class="table">
          <thead>
            <tr>
              <th>Product</th>
              <th class="right">Current Stock</th>
              <th class="right">Reorder Level</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let p of products()">
              <td>{{ p.name }} ({{ p.sku }})</td>
              <td class="right">{{ p.quantityOnHand }}</td>
              <td class="right">{{ p.reorderLevel }}</td>
              <td>
                <span class="badge" [class.badge-warn]="p.quantityOnHand <= p.reorderLevel" [class.badge-ok]="p.quantityOnHand > p.reorderLevel">
                  {{ p.quantityOnHand <= p.reorderLevel ? 'Low Stock' : 'OK' }}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="card">
        <h3>Recent Stock Transactions</h3>
        <table class="table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Product</th>
              <th>Type</th>
              <th class="right">Change</th>
              <th>Reference</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let t of transactions()">
              <td>{{ t.transactionDate | date:'yyyy-MM-dd HH:mm' }}</td>
              <td>{{ t.productName }}</td>
              <td>{{ getTransactionTypeName(t.type) }}</td>
              <td class="right" [class.positive]="t.quantityChange > 0" [class.negative]="t.quantityChange < 0">
                {{ t.quantityChange > 0 ? '+' : '' }}{{ t.quantityChange }}
              </td>
              <td>{{ t.reference || '-' }}</td>
            </tr>
          </tbody>
        </table>
        <div *ngIf="transactions().length === 0" class="hint">No stock transactions found.</div>
      </div>
    </section>
  </div>
  `,
  styles: `
  .layout { display: grid; grid-template-columns: 280px 1fr; min-height: 100vh; background: #fafafa; }
  .sidebar { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: #fff; padding: 24px; box-shadow: 2px 0 8px rgba(0,0,0,0.1); }
  .sidebar h2 { margin: 0 0 32px; font-weight: 300; font-size: 24px; letter-spacing: 0.5px; }
  .sidebar nav { display: grid; gap: 4px; }
  .sidebar a { color: rgba(255,255,255,0.8); text-decoration: none; padding: 16px 20px; border-radius: 12px; transition: all 0.3s ease; font-weight: 500; display: flex; align-items: center; }
  .sidebar a:hover { background: rgba(255,255,255,0.1); color: #fff; transform: translateX(4px); }
  .sidebar a.active { background: rgba(255,255,255,0.2); color: #fff; box-shadow: 0 4px 12px rgba(0,0,0,0.15); }
  .content { padding: 32px; background: #fafafa; }
  .page-header { display: flex; gap: 16px; align-items: center; justify-content: space-between; margin-bottom: 24px; }
  .page-header h1 { margin: 0; color: #212121; font-weight: 300; font-size: 32px; }
  .actions { display: flex; gap: 12px; }
  button { padding: 12px 20px; border: 1px solid #e0e0e0; border-radius: 8px; font-size: 14px; transition: all 0.3s ease; font-weight: 500; }
  .primary { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: #fff; border: none; }
  .primary:hover { transform: translateY(-1px); box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3); }
  .secondary { background: #fff; color: #667eea; border: 1px solid #667eea; }
  .secondary:hover { background: #667eea; color: #fff; }
  .success { background: linear-gradient(135deg, #4caf50 0%, #45a049 100%); color: #fff; border: none; }
  .success:hover { transform: translateY(-1px); box-shadow: 0 4px 12px rgba(76, 175, 80, 0.3); }

  .card { background: #fff; border-radius: 16px; padding: 24px; margin-top: 24px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); border: 1px solid #e0e0e0; }
  .form-grid { display: grid; grid-template-columns: 2fr 2fr; gap: 24px; }
  .form-section { display: grid; gap: 12px; }
  .form-section.full { grid-column: 1 / -1; }
  .field { display: grid; gap: 8px; }
  .field span { color: #212121; font-weight: 500; font-size: 14px; }
  .hint { color: #757575; margin-bottom: 8px; font-size: 12px; }
  .form-actions { display: flex; gap: 12px; margin-top: 20px; }

  .table { width: 100%; border-collapse: collapse; }
  .table th, .table td { padding: 16px; border-bottom: 1px solid #f5f5f5; }
  .table thead th { text-align: left; color: #757575; font-weight: 500; font-size: 14px; text-transform: uppercase; letter-spacing: 0.5px; }
  .table tbody tr:hover { background: #f8f9fa; }
  .right { text-align: right; }
  .badge { padding: 6px 12px; border-radius: 16px; font-size: 12px; font-weight: 500; }
  .badge-warn { background: #fff3e0; color: #f57c00; }
  .badge-ok { background: #e8f5e8; color: #2e7d32; }
  .positive { color: #2e7d32; font-weight: 500; }
  .negative { color: #d32f2f; font-weight: 500; }

  @media (max-width: 1200px) { .layout { grid-template-columns: 1fr; } .form-grid { grid-template-columns: 1fr; } .sidebar { padding: 16px; } .content { padding: 16px; } }
  `
})
export class StockComponent {
  private stockSvc = inject(StockService);
  private productsSvc = inject(ProductsService);
  private vendorsSvc = inject(VendorsService);

  products = signal<ProductDto[]>([]);
  vendors = signal<VendorDto[]>([]);
  transactions = signal<StockTransactionDto[]>([]);

  showPurchase = false;
  showAdjust = false;

  purchaseReq: PurchaseStockRequest = { productId: 0, vendorId: 0, quantity: 1, unitCost: 0 };
  adjustReq: AdjustStockRequest = { productId: 0, quantityChange: 0, reason: '' };

  ngOnInit() {
    this.loadData();
  }

  loadData() {
    this.productsSvc.search('', 1, 100).subscribe(r => this.products.set(r.items));
    this.vendorsSvc.search('', 1, 100).subscribe(r => this.vendors.set(r.items));
    this.stockSvc.getTransactions(undefined, 1, 50).subscribe(r => this.transactions.set(r.items));
  }

  togglePurchase() { this.showPurchase = !this.showPurchase; this.showAdjust = false; }
  toggleAdjust() { this.showAdjust = !this.showAdjust; this.showPurchase = false; }

  canPurchase() { return this.purchaseReq.productId > 0 && this.purchaseReq.vendorId > 0 && this.purchaseReq.quantity > 0 && this.purchaseReq.unitCost >= 0; }
  canAdjust() { return this.adjustReq.productId > 0 && this.adjustReq.quantityChange !== 0 && this.adjustReq.reason.trim() !== ''; }

  purchaseStock() {
    if (!this.canPurchase()) return;
    this.stockSvc.purchaseStock(this.purchaseReq).subscribe(() => {
      this.togglePurchase();
      this.purchaseReq = { productId: 0, vendorId: 0, quantity: 1, unitCost: 0 };
      this.loadData(); // Refresh all data
    });
  }

  adjustStock() {
    if (!this.canAdjust()) return;
    this.stockSvc.adjustStock(this.adjustReq).subscribe(() => {
      this.toggleAdjust();
      this.adjustReq = { productId: 0, quantityChange: 0, reason: '' };
      this.loadData(); // Refresh all data
    });
  }

  getTransactionTypeName(type: number): string {
    switch (type) {
      case 1: return 'Purchase';
      case 2: return 'Sale';
      case 3: return 'Adjustment +';
      case 4: return 'Adjustment -';
      case 5: return 'Return from Customer';
      case 6: return 'Return to Vendor';
      default: return 'Unknown';
    }
  }
}
