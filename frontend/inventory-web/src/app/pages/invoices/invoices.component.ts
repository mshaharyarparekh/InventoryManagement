import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { InvoicesService, InvoiceDto, CreateInvoiceRequest, InvoiceItemRequest } from '../../services/invoices.service';
import { ProductsService, ProductDto } from '../../services/products.service';
import { CustomersService, CustomerDto } from '../../services/customers.service';

@Component({
  selector: 'app-invoices',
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
        <a routerLink="/invoices" class="active">Invoices</a>
        <a routerLink="/stock">Stock</a>
      </nav>
    </aside>
    <section class="content">
      <header class="page-header">
        <h1>Invoices</h1>
        <div class="actions">
          <input [(ngModel)]="query" (ngModelChange)="load()" placeholder="Search invoice no. or customer" aria-label="Search invoices" />
          <button class="primary" (click)="toggleCreate()">New Invoice</button>
        </div>
      </header>

      <div class="card" *ngIf="showCreate">
        <form (ngSubmit)="create()" #f="ngForm" class="form-grid" novalidate>
          <div class="form-section full">
            <h3>Bill To</h3>
            <label class="field">
              <span>Customer</span>
              <select [(ngModel)]="createReq.customerId" name="customerId" aria-label="Customer">
                <option [ngValue]="undefined">Walk-in</option>
                <option *ngFor="let c of customers()" [ngValue]="c.id">{{ c.name }}</option>
              </select>
              <small>Select a saved customer or use Walk-in for quick billing.</small>
            </label>
          </div>

          <div class="form-section">
            <h3>Tax & Discount</h3>
            <label class="field">
              <span>Tax Type</span>
              <select [(ngModel)]="createReq.taxType" name="taxType" aria-label="Tax Type">
                <option [ngValue]="0">None</option>
                <option [ngValue]="1">GST</option>
                <option [ngValue]="2">VAT</option>
              </select>
              <small>Choose applicable tax scheme. Defaults to GST.</small>
            </label>
            <label class="field">
              <span>Tax %</span>
              <input type="number" [(ngModel)]="createReq.taxRatePercent" name="taxRatePercent" step="0.01" aria-label="Tax percent" />
              <small>Enter combined tax rate (e.g., 18 for 18%).</small>
            </label>
            <label class="field">
              <span>Invoice Discount</span>
              <input type="number" [(ngModel)]="createReq.discountAmount" name="discountAmount" step="0.01" aria-label="Discount" />
              <small>Flat discount applied to subtotal before tax.</small>
            </label>
          </div>

          <div class="form-section payment-section">
            <h3>Payment Status</h3>
            <div class="payment-options">
              <label class="field checkbox">
                <input type="radio" name="paymentStatus" [(ngModel)]="paymentStatus" value="unpaid" (ngModelChange)="onPaymentStatusChange()" />
                <span>Unpaid</span>
              </label>
              <label class="field checkbox">
                <input type="radio" name="paymentStatus" [(ngModel)]="paymentStatus" value="partial" (ngModelChange)="onPaymentStatusChange()" />
                <span>Partial Payment</span>
              </label>
              <label class="field checkbox">
                <input type="radio" name="paymentStatus" [(ngModel)]="paymentStatus" value="paid" (ngModelChange)="onPaymentStatusChange()" />
                <span>Fully Paid</span>
              </label>
            </div>
            <label class="field">
              <span>Amount Paid</span>
              <input type="number" [(ngModel)]="createReq.amountPaid" name="amountPaid" step="0.01" aria-label="Amount paid" [disabled]="paymentStatus === 'paid'" />
              <small *ngIf="paymentStatus === 'unpaid'">Leave as 0 for unpaid invoice</small>
              <small *ngIf="paymentStatus === 'partial'">Enter partial amount received</small>
              <small *ngIf="paymentStatus === 'paid'">Auto-filled with grand total</small>
            </label>
            <div class="payment-summary" *ngIf="paymentStatus !== 'unpaid'">
              <div class="summary-row">
                <span>Grand Total:</span>
                <span>{{ previewTotal() | number:'1.2-2' }}</span>
              </div>
              <div class="summary-row">
                <span>Amount Paid:</span>
                <span>{{ (createReq.amountPaid || 0) | number:'1.2-2' }}</span>
              </div>
              <div class="summary-row" *ngIf="paymentStatus === 'partial'">
                <span>Remaining:</span>
                <span>{{ (previewTotal() - (createReq.amountPaid || 0)) | number:'1.2-2' }}</span>
              </div>
            </div>
          </div>

          <div class="form-section full">
            <h3>Line Items</h3>
            <div class="hint">Add products, quantities, and optional line discounts.</div>
            <div class="line" *ngFor="let li of items(); let i = index">
              <label class="field">
                <span>Product</span>
                <select [(ngModel)]="li.productId" name="product-{{i}}" required aria-label="Product">
                  <option [ngValue]="0" disabled>Select a product</option>
                  <option *ngFor="let p of productOptions()" [ngValue]="p.id">{{ p.name }}</option>
                </select>
                <small *ngIf="li.productId === 0" class="error">Required</small>
              </label>
              <label class="field">
                <span>Qty</span>
                <input type="number" min="1" [(ngModel)]="li.quantity" name="qty-{{i}}" required aria-label="Quantity" />
                <small *ngIf="li.quantity <= 0" class="error">Must be > 0</small>
              </label>
              <label class="field">
                <span>Unit Price</span>
                <input type="number" min="0" step="0.01" [(ngModel)]="li.unitPrice" name="price-{{i}}" required aria-label="Unit price" />
                <small *ngIf="li.unitPrice < 0" class="error">Must be >= 0</small>
              </label>
              <label class="field">
                <span>Line Discount</span>
                <input type="number" min="0" step="0.01" [(ngModel)]="li.lineDiscount" name="disc-{{i}}" aria-label="Line discount" />
              </label>
              <div class="line-actions">
                <button type="button" (click)="removeItem(i)">Remove</button>
              </div>
            </div>
            <button type="button" class="secondary" (click)="addItem()">+ Add Item</button>
          </div>

          <div class="form-section full totals">
            <div class="totals-row">
              <span>Subtotal</span>
              <span>{{ previewSubtotal() | number:'1.2-2' }}</span>
            </div>
            <div class="totals-row">
              <span>Discount</span>
              <span>- {{ createReq.discountAmount | number:'1.2-2' }}</span>
            </div>
            <div class="totals-row">
              <span>Tax ({{ createReq.taxRatePercent || 0 }}%)</span>
              <span>{{ previewTax() | number:'1.2-2' }}</span>
            </div>
            <div class="totals-row grand">
              <span>Grand Total</span>
              <span>{{ previewTotal() | number:'1.2-2' }}</span>
            </div>
          </div>

          <div class="form-actions full">
            <button type="submit" class="success" [disabled]="!canSave()" aria-label="Create invoice">Create Invoice</button>
            <button type="button" (click)="toggleCreate()">Cancel</button>
          </div>
        </form>
      </div>

      <div class="card">
        <table class="table">
          <thead>
            <tr>
              <th>No</th>
              <th>Date</th>
              <th>Customer</th>
              <th class="right">Total</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let i of invoices()">
              <td>{{ i.invoiceNumber }}</td>
              <td>{{ i.invoiceDate | date:'yyyy-MM-dd' }}</td>
              <td>{{ i.customerName || 'Walk-in' }}</td>
              <td class="right">{{ i.totalAmount | number:'1.2-2' }}</td>
              <td><span class="badge" [class.badge-ok]="i.isPaid" [class.badge-warn]="!i.isPaid">{{ i.isPaid ? 'Paid' : 'Unpaid' }}</span></td>
              <td>
                <button (click)="download(i.id)" aria-label="Download PDF">PDF</button>
              </td>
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
  .actions { display: flex; gap: 12px; }
  input, select, button { padding: 12px 16px; border: 1px solid #e0e0e0; border-radius: 8px; font-size: 14px; transition: all 0.3s ease; }
  input:focus, select:focus { outline: none; border-color: #667eea; box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1); }
  .primary { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: #fff; border: none; font-weight: 500; }
  .primary:hover { transform: translateY(-1px); box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3); }
  .secondary { background: #fff; color: #667eea; border: 1px solid #667eea; font-weight: 500; }
  .secondary:hover { background: #667eea; color: #fff; }
  .success { background: linear-gradient(135deg, #4caf50 0%, #45a049 100%); color: #fff; border: none; font-weight: 500; }
  .success:hover { transform: translateY(-1px); box-shadow: 0 4px 12px rgba(76, 175, 80, 0.3); }

  .card { background: #fff; border-radius: 16px; padding: 24px; margin-top: 24px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); border: 1px solid #e0e0e0; }
  .form-grid { display: grid; grid-template-columns: 2fr 2fr; gap: 24px; }
  .form-section { display: grid; gap: 12px; }
  .form-section.full { grid-column: 1 / -1; }
  .field { display: grid; gap: 8px; }
  .field span { color: #212121; font-weight: 500; font-size: 14px; }
  .hint { color: #757575; margin-bottom: 8px; font-size: 12px; }
  .error { color: #f44336; font-size: 12px; }

  .payment-section { background: #f8f9fa; border: 1px solid #e0e0e0; border-radius: 12px; padding: 20px; }
  .payment-options { display: flex; gap: 20px; margin-bottom: 16px; }
  .payment-options .field { display: flex; align-items: center; gap: 8px; }
  .payment-options input[type="radio"] { margin: 0; }
  .payment-summary { background: #fff; border: 1px solid #e0e0e0; border-radius: 8px; padding: 16px; margin-top: 12px; }
  .summary-row { display: flex; justify-content: space-between; padding: 8px 0; }
  .summary-row:not(:last-child) { border-bottom: 1px solid #f5f5f5; }

  .line-items { grid-column: 1 / -1; display: grid; gap: 12px; }
  .line { display: grid; grid-template-columns: 3fr 1fr 1fr 1fr auto; gap: 12px; align-items: end; }

  .totals { background: #f8f9fa; border: 1px solid #e0e0e0; border-radius: 12px; padding: 20px; }
  .totals-row { display: flex; justify-content: space-between; padding: 8px 0; }
  .totals-row.grand { font-weight: 600; border-top: 2px solid #e0e0e0; margin-top: 12px; padding-top: 16px; font-size: 18px; }

  .table { width: 100%; border-collapse: collapse; }
  .table th, .table td { padding: 16px; border-bottom: 1px solid #f5f5f5; }
  .table thead th { text-align: left; color: #757575; font-weight: 500; font-size: 14px; text-transform: uppercase; letter-spacing: 0.5px; }
  .table tbody tr:hover { background: #f8f9fa; }
  .right { text-align: right; }
  .badge { padding: 6px 12px; border-radius: 16px; font-size: 12px; font-weight: 500; }
  .badge-warn { background: #fff3e0; color: #f57c00; }
  .badge-ok { background: #e8f5e8; color: #2e7d32; }

  @media (max-width: 1200px) { .layout { grid-template-columns: 1fr; } .form-grid { grid-template-columns: 1fr; } .line { grid-template-columns: 1fr; } .sidebar { padding: 16px; } .content { padding: 16px; } }
  `
})
export class InvoicesComponent {
  private invoicesSvc = inject(InvoicesService);
  private productsSvc = inject(ProductsService);
  private customersSvc = inject(CustomersService);

  invoices = signal<InvoiceDto[]>([]);
  productOptions = signal<ProductDto[]>([]);
  customers = signal<CustomerDto[]>([]);

  query = '';
  showCreate = false;

  items = signal<InvoiceItemRequest[]>([]);
  createReq: CreateInvoiceRequest = { customerId: undefined, discountAmount: 0, taxType: 1, taxRatePercent: 18, items: [], amountPaid: 0 } as any;

  paymentStatus = 'unpaid';

  previewSubtotal = computed(() => this.items().reduce((s, li) => s + Math.max(0, (li.unitPrice * li.quantity) - (li.lineDiscount || 0)), 0));
  previewTax = computed(() => Math.max(0, (this.previewSubtotal() - (this.createReq.discountAmount || 0)) * ((this.createReq.taxRatePercent || 0) / 100)));
  previewTotal = computed(() => Math.max(0, this.previewSubtotal() - (this.createReq.discountAmount || 0) + this.previewTax()));

  onPaymentStatusChange() {
    switch (this.paymentStatus) {
      case 'unpaid':
        this.createReq.amountPaid = 0;
        break;
      case 'partial':
        // Keep current amount or set to 0 if not set
        if (this.createReq.amountPaid === 0) {
          this.createReq.amountPaid = 0;
        }
        break;
      case 'paid':
        this.createReq.amountPaid = this.previewTotal();
        break;
    }
  }

  ngOnInit() {
    this.load();
    this.productsSvc.search('', 1, 100).subscribe(r => this.productOptions.set(r.items));
    this.customersSvc.search('', 1, 100).subscribe(r => this.customers.set(r.items));
  }

  load() { this.invoicesSvc.search(this.query, 1, 50).subscribe(r => this.invoices.set(r.items)); }
  toggleCreate() { this.showCreate = !this.showCreate; if (this.showCreate && this.items().length === 0) this.addItem(); this.paymentStatus = 'unpaid'; this.onPaymentStatusChange(); }
  addItem() { this.items.update(list => [...list, { productId: this.productOptions()[0]?.id ?? 0, quantity: 1, unitPrice: 0, lineDiscount: 0 }]); this.updateCreateReq(); }
  removeItem(i: number) { this.items.update(list => list.filter((_, idx) => idx !== i)); this.updateCreateReq(); }
  canSave() { return this.items().length > 0 && this.items().every(li => li.productId > 0 && li.quantity > 0 && li.unitPrice >= 0); }
  updateCreateReq() { this.createReq.items = this.items(); }

  create() {
    this.updateCreateReq();
    if (!this.canSave()) return;
    this.invoicesSvc.create(this.createReq).subscribe(() => { this.toggleCreate(); this.items.set([]); this.createReq = { customerId: undefined, discountAmount: 0, taxType: 1, taxRatePercent: 18, items: [], amountPaid: 0 } as any; this.load(); });
  }

  download(id: number) {
    this.invoicesSvc.downloadPdf(id).subscribe(blob => {
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = `invoice-${id}.pdf`; a.click();
      window.URL.revokeObjectURL(url);
    });
  }
}
