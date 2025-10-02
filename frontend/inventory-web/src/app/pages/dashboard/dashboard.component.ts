import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { DashboardService, DashboardDto } from '../../services/dashboard.service';
import { ProductsService, ProductDto } from '../../services/products.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
  <div class="layout">
    <aside class="sidebar">
      <h2>Inventory</h2>
      <nav>
        <a routerLink="/dashboard" class="active">Dashboard</a>
        <a routerLink="/products">Products</a>
        <a routerLink="/customers">Customers</a>
        <a routerLink="/vendors">Vendors</a>
        <a routerLink="/invoices">Invoices</a>
        <a routerLink="/stock">Stock</a>
      </nav>
    </aside>
    <section class="content">
      <header class="page-header">
        <h1>Dashboard</h1>
      </header>

      <div class="grid">
        <div class="stat-card">
          <div class="label">Today</div>
          <div class="value">{{ (data()?.sales?.today || 0) | number:'1.2-2' }}</div>
        </div>
        <div class="stat-card">
          <div class="label">This Week</div>
          <div class="value">{{ (data()?.sales?.thisWeek || 0) | number:'1.2-2' }}</div>
        </div>
        <div class="stat-card">
          <div class="label">This Month</div>
          <div class="value">{{ (data()?.sales?.thisMonth || 0) | number:'1.2-2' }}</div>
        </div>
        <div class="stat-card warn">
          <div class="label">Pending Payments</div>
          <div class="value">{{ (data()?.pendingPayments || 0) | number:'1.2-2' }}</div>
        </div>
      </div>

      <div class="card">
        <h3>Top Selling Items</h3>
        <table class="table">
          <thead><tr><th>Product</th><th class="right">Qty</th></tr></thead>
          <tbody>
            <tr *ngFor="let t of (data()?.topSellingItems || [])">
              <td>{{ t.productName }}</td>
              <td class="right">{{ t.quantitySold }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="card">
        <h3 class="warn">Low Stock Alerts</h3>
        <table class="table">
          <thead><tr><th>SKU</th><th>Name</th><th class="right">Qty</th><th class="right">Reorder</th></tr></thead>
          <tbody>
            <tr *ngFor="let p of lowStock()">
              <td>{{ p.sku }}</td>
              <td>{{ p.name }}</td>
              <td class="right">{{ p.quantityOnHand }}</td>
              <td class="right warn">{{ p.reorderLevel }}</td>
            </tr>
          </tbody>
        </table>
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
  .grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 24px; margin-bottom: 32px; }
  .stat-card { background: #fff; border-radius: 16px; padding: 24px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); transition: all 0.3s ease; border: 1px solid #e0e0e0; }
  .stat-card:hover { transform: translateY(-2px); box-shadow: 0 8px 24px rgba(0,0,0,0.15); }
  .stat-card .label { color: #757575; font-weight: 500; font-size: 14px; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 8px; }
  .stat-card .value { font-size: 32px; font-weight: 300; color: #212121; }
  .stat-card.warn { border-left: 4px solid #ff9800; }
  .warn { color: #ff9800; }
  .card { background: #fff; border-radius: 16px; padding: 24px; margin-top: 24px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); border: 1px solid #e0e0e0; }
  .card h3 { margin: 0 0 20px; color: #212121; font-weight: 400; font-size: 20px; }
  .table { width: 100%; border-collapse: collapse; }
  .table th, .table td { padding: 16px; border-bottom: 1px solid #f5f5f5; }
  .table thead th { text-align: left; color: #757575; font-weight: 500; font-size: 14px; text-transform: uppercase; letter-spacing: 0.5px; }
  .table tbody tr:hover { background: #f8f9fa; }
  .right { text-align: right; }
  @media (max-width: 1200px) { .grid { grid-template-columns: repeat(2, 1fr); } }
  @media (max-width: 768px) { .grid { grid-template-columns: 1fr; } .layout { grid-template-columns: 1fr; } .sidebar { padding: 16px; } .content { padding: 16px; } }
  `
})
export class DashboardComponent {
  private dashboard = inject(DashboardService);
  private products = inject(ProductsService);

  data = signal<DashboardDto | null>(null);
  lowStock = signal<ProductDto[]>([]);

  ngOnInit() {
    this.dashboard.get().subscribe(d => this.data.set(d));
    this.products.lowStock().subscribe(p => this.lowStock.set(p));
  }
}
