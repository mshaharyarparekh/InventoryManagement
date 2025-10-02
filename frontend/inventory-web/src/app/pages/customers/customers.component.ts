import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { CustomersService, CustomerDto, CreateCustomerRequest, UpdateCustomerRequest } from '../../services/customers.service';

@Component({
  selector: 'app-customers',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
  <div class="layout">
    <aside class="sidebar">
      <h2>Inventory</h2>
      <nav>
        <a routerLink="/dashboard">Dashboard</a>
        <a routerLink="/products">Products</a>
        <a routerLink="/customers" class="active">Customers</a>
        <a routerLink="/vendors">Vendors</a>
        <a routerLink="/invoices">Invoices</a>
        <a routerLink="/stock">Stock</a>
      </nav>
    </aside>
    <section class="content">
      <header class="page-header">
        <h1>Customers</h1>
        <div class="actions">
          <input [(ngModel)]="query" (ngModelChange)="load()" placeholder="Search customers" />
          <button class="primary" (click)="toggleCreate()">Add Customer</button>
        </div>
      </header>

      <div class="card" *ngIf="showCreate">
        <form (ngSubmit)="create()" #f="ngForm" class="form-grid">
          <input [(ngModel)]="createReq.name" name="name" required placeholder="Name" />
          <input [(ngModel)]="createReq.phone" name="phone" placeholder="Phone" />
          <input [(ngModel)]="createReq.email" name="email" placeholder="Email" />
          <input [(ngModel)]="createReq.address" name="address" placeholder="Address" />
          <div class="form-actions">
            <button type="submit" class="success" [disabled]="f.invalid">Save</button>
            <button type="button" (click)="toggleCreate()">Cancel</button>
          </div>
        </form>
      </div>

      <div class="card" *ngIf="showEdit">
        <form (ngSubmit)="update()" #f="ngForm" class="form-grid">
          <input [(ngModel)]="editReq.name" name="name" required placeholder="Name" />
          <input [(ngModel)]="editReq.phone" name="phone" placeholder="Phone" />
          <input [(ngModel)]="editReq.email" name="email" placeholder="Email" />
          <input [(ngModel)]="editReq.address" name="address" placeholder="Address" />
          <div class="form-actions">
            <button type="submit" class="success" [disabled]="f.invalid">Update</button>
            <button type="button" (click)="toggleEdit()">Cancel</button>
          </div>
        </form>
      </div>

      <div class="card">
        <table class="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Phone</th>
              <th>Email</th>
              <th>Address</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let c of items()">
              <td>{{ c.name }}</td>
              <td>{{ c.phone || '-' }}</td>
              <td>{{ c.email || '-' }}</td>
              <td>{{ c.address || '-' }}</td>
              <td><span class="badge" [class.badge-ok]="c.isActive" [class.badge-warn]="!c.isActive">{{ c.isActive ? 'Active' : 'Inactive' }}</span></td>
              <td>
                <button (click)="edit(c)" class="secondary">Edit</button>
                <button (click)="delete(c.id)" class="warn">Delete</button>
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
  input { padding: 12px 16px; border: 1px solid #e0e0e0; border-radius: 8px; font-size: 14px; transition: all 0.3s ease; }
  input:focus { outline: none; border-color: #667eea; box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1); }
  .primary { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: #fff; border: none; padding: 12px 20px; border-radius: 8px; font-weight: 500; transition: all 0.3s ease; }
  .primary:hover { transform: translateY(-1px); box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3); }
  .success { background: linear-gradient(135deg, #4caf50 0%, #45a049 100%); color: #fff; border: none; padding: 12px 20px; border-radius: 8px; font-weight: 500; transition: all 0.3s ease; }
  .success:hover { transform: translateY(-1px); box-shadow: 0 4px 12px rgba(76, 175, 80, 0.3); }
  .warn { background: linear-gradient(135deg, #f44336 0%, #d32f2f 100%); color: #fff; border: none; padding: 8px 12px; border-radius: 6px; font-weight: 500; transition: all 0.3s ease; }
  .warn:hover { transform: translateY(-1px); box-shadow: 0 4px 12px rgba(244, 67, 54, 0.3); }
  .card { background: #fff; border-radius: 16px; padding: 24px; margin-top: 24px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); border: 1px solid #e0e0e0; }
  .table { width: 100%; border-collapse: collapse; }
  .table th, .table td { padding: 16px; border-bottom: 1px solid #f5f5f5; }
  .table thead th { text-align: left; color: #757575; font-weight: 500; font-size: 14px; text-transform: uppercase; letter-spacing: 0.5px; }
  .table tbody tr:hover { background: #f8f9fa; }
  .badge { padding: 6px 12px; border-radius: 16px; font-size: 12px; font-weight: 500; }
  .badge-warn { background: #fff3e0; color: #f57c00; }
  .badge-ok { background: #e8f5e8; color: #2e7d32; }
  @media (max-width: 1200px) {
    .layout { grid-template-columns: 1fr; }
    .sidebar { grid-row: 1; padding: 16px; }
    .content { padding: 16px; }
    .form-grid { grid-template-columns: 1fr; }
  }
  `
})
export class CustomersComponent {
  private svc = inject(CustomersService);
  items = signal<CustomerDto[]>([]);
  query = '';
  showCreate = false;
  showEdit = false;
  editingId = 0;
  createReq: CreateCustomerRequest = { name: '', phone: '', email: '', address: '' };
  editReq: UpdateCustomerRequest = { name: '', phone: '', email: '', address: '', isActive: true };

  ngOnInit() { this.load(); }
  load() { this.svc.search(this.query, 1, 50).subscribe(r => this.items.set(r.items)); }
  toggleCreate() { this.showCreate = !this.showCreate; this.showEdit = false; }
  toggleEdit() { this.showEdit = !this.showEdit; this.showCreate = false; }
  create() { this.svc.create(this.createReq).subscribe(() => { this.toggleCreate(); this.createReq = { name: '', phone: '', email: '', address: '' }; this.load(); }); }
  edit(customer: CustomerDto) { this.editingId = customer.id; this.editReq = { name: customer.name, phone: customer.phone || '', email: customer.email || '', address: customer.address || '', isActive: customer.isActive }; this.toggleEdit(); }
  update() { this.svc.update(this.editingId, this.editReq).subscribe(() => { this.toggleEdit(); this.load(); }); }
  delete(id: number) { if (confirm('Are you sure you want to delete this customer?')) { this.svc.remove(id).subscribe(() => this.load()); } }
}
