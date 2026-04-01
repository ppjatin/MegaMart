import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { CustomerService } from '../services/customer.service';
import { SaleService } from '../services/sale.service';
import { Customer, Sale } from '../models/models';

@Component({
  selector: 'app-customers',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatCardModule, MatTableModule, MatButtonModule, MatIconModule, MatFormFieldModule, MatInputModule, MatExpansionModule, MatSnackBarModule],
  template: `
    <div class="page-grid">
      <mat-card>
        <mat-card-header>
          <mat-card-title>{{ editingId ? 'Edit' : 'Add' }} Customer</mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <form [formGroup]="form" (ngSubmit)="save()">
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Name</mat-label>
              <input matInput formControlName="name">
            </mat-form-field>
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Phone</mat-label>
              <input matInput formControlName="phone">
            </mat-form-field>
            <div class="btn-row">
              <button mat-raised-button color="primary" type="submit" [disabled]="form.invalid">
                {{ editingId ? 'Update' : 'Add' }}
              </button>
              @if (editingId) {
                <button mat-button type="button" (click)="cancelEdit()">Cancel</button>
              }
            </div>
          </form>
        </mat-card-content>
      </mat-card>

      <mat-card>
        <mat-card-header>
          <mat-card-title><mat-icon>people</mat-icon> Customers</mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Search</mat-label>
            <input matInput (input)="onSearch($event)" placeholder="Search by name or phone...">
            <mat-icon matSuffix>search</mat-icon>
          </mat-form-field>
          <table mat-table [dataSource]="customers" class="full-width">
            <ng-container matColumnDef="id"><th mat-header-cell *matHeaderCellDef>#</th><td mat-cell *matCellDef="let c">{{ c.id }}</td></ng-container>
            <ng-container matColumnDef="name"><th mat-header-cell *matHeaderCellDef>Name</th><td mat-cell *matCellDef="let c">{{ c.name }}</td></ng-container>
            <ng-container matColumnDef="phone"><th mat-header-cell *matHeaderCellDef>Phone</th><td mat-cell *matCellDef="let c">{{ c.phone }}</td></ng-container>
            <ng-container matColumnDef="actions"><th mat-header-cell *matHeaderCellDef>Actions</th>
              <td mat-cell *matCellDef="let c">
                <button mat-icon-button color="primary" (click)="edit(c)"><mat-icon>edit</mat-icon></button>
                <button mat-icon-button (click)="viewHistory(c.id)" matTooltip="Purchase History"><mat-icon>receipt_long</mat-icon></button>
                <button mat-icon-button color="warn" (click)="delete(c.id)"><mat-icon>delete</mat-icon></button>
              </td>
            </ng-container>
            <tr mat-header-row *matHeaderRowDef="['id','name','phone','actions']"></tr>
            <tr mat-row *matRowDef="let row; columns: ['id','name','phone','actions'];"></tr>
          </table>

          @if (purchaseHistory.length > 0) {
            <mat-expansion-panel class="history-panel" [expanded]="true">
              <mat-expansion-panel-header>
                <mat-panel-title>Purchase History</mat-panel-title>
              </mat-expansion-panel-header>
              @for (sale of purchaseHistory; track sale.id) {
                <div class="history-item">
                  <strong>Sale #{{ sale.id }}</strong> - {{ sale.createdAt | date:'medium' }} -
                  Net: {{ sale.netAmount | currency:'INR' }}
                  ({{ sale.items.length }} items)
                </div>
              }
            </mat-expansion-panel>
          }
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .page-grid { display: grid; grid-template-columns: 1fr 2fr; gap: 24px; }
    .full-width { width: 100%; }
    .btn-row { display: flex; gap: 8px; }
    .history-panel { margin-top: 16px; }
    .history-item { padding: 8px 0; border-bottom: 1px solid #eee; }
  `]
})
export class CustomersComponent implements OnInit {
  customers: Customer[] = [];
  allCustomers: Customer[] = [];
  form: FormGroup;
  editingId: number | null = null;
  purchaseHistory: Sale[] = [];

  constructor(
    private customerService: CustomerService,
    private saleService: SaleService,
    private fb: FormBuilder,
    private snackBar: MatSnackBar
  ) {
    this.form = this.fb.group({
      name: ['', Validators.required],
      phone: ['', Validators.required]
    });
  }

  ngOnInit(): void { this.load(); }

  load(): void {
    this.customerService.getAll().subscribe(c => {
      this.customers = c;
      this.allCustomers = c;
    });
  }

  onSearch(event: Event): void {
    const term = (event.target as HTMLInputElement).value.toLowerCase();
    this.customers = this.allCustomers.filter(c =>
      c.name.toLowerCase().includes(term) || c.phone.includes(term)
    );
  }

  save(): void {
    const obs = this.editingId
      ? this.customerService.update(this.editingId, this.form.value)
      : this.customerService.create(this.form.value);

    obs.subscribe({
      next: () => {
        this.snackBar.open(`Customer ${this.editingId ? 'updated' : 'created'}`, 'Close', { duration: 2000 });
        this.form.reset();
        this.editingId = null;
        this.load();
      },
      error: (err) => this.snackBar.open(err.error?.error || 'Save failed', 'Close', { duration: 3000 })
    });
  }

  edit(customer: Customer): void {
    this.editingId = customer.id;
    this.form.patchValue({ name: customer.name, phone: customer.phone });
  }

  cancelEdit(): void {
    this.editingId = null;
    this.form.reset();
  }

  viewHistory(customerId: number): void {
    this.saleService.getByCustomer(customerId).subscribe(sales => this.purchaseHistory = sales);
  }

  delete(id: number): void {
    if (confirm('Delete this customer?')) {
      this.customerService.delete(id).subscribe({
        next: () => { this.snackBar.open('Deleted', 'Close', { duration: 2000 }); this.load(); },
        error: (err) => this.snackBar.open(err.error?.error || 'Delete failed', 'Close', { duration: 3000 })
      });
    }
  }
}
