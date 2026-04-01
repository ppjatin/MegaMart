import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatButtonModule } from '@angular/material/button';
import { ProductService } from '../services/product.service';
import { InventoryReport } from '../models/models';

@Component({
  selector: 'app-inventory',
  standalone: true,
  imports: [CommonModule, FormsModule, MatCardModule, MatTableModule, MatFormFieldModule, MatInputModule, MatIconModule, MatChipsModule, MatButtonModule],
  template: `
    <mat-card>
      <mat-card-header>
        <mat-card-title><mat-icon>warehouse</mat-icon> Inventory Management</mat-card-title>
      </mat-card-header>
      <mat-card-content>
        <div class="toolbar">
          <mat-form-field appearance="outline">
            <mat-label>Low Stock Threshold</mat-label>
            <input matInput type="number" [(ngModel)]="threshold" (ngModelChange)="load()">
          </mat-form-field>
          <div class="stats">
            <mat-chip-set>
              <mat-chip color="primary" highlighted>Total: {{ inventory.length }}</mat-chip>
              <mat-chip color="warn" highlighted>Low Stock: {{ lowStockCount }}</mat-chip>
              <mat-chip color="accent" highlighted>Value: {{ totalValue | currency:'INR' }}</mat-chip>
            </mat-chip-set>
          </div>
        </div>

        <table mat-table [dataSource]="inventory" class="full-width">
          <ng-container matColumnDef="productName"><th mat-header-cell *matHeaderCellDef>Product</th><td mat-cell *matCellDef="let i">{{ i.productName }}</td></ng-container>
          <ng-container matColumnDef="barcode"><th mat-header-cell *matHeaderCellDef>Barcode</th><td mat-cell *matCellDef="let i">{{ i.barcode }}</td></ng-container>
          <ng-container matColumnDef="categoryName"><th mat-header-cell *matHeaderCellDef>Category</th><td mat-cell *matCellDef="let i">{{ i.categoryName }}</td></ng-container>
          <ng-container matColumnDef="stock"><th mat-header-cell *matHeaderCellDef>Stock</th>
            <td mat-cell *matCellDef="let i" [class.low-stock]="i.isLowStock">
              {{ i.stock }}
              @if (i.isLowStock) {
                <mat-icon class="warn-icon">warning</mat-icon>
              }
            </td>
          </ng-container>
          <ng-container matColumnDef="price"><th mat-header-cell *matHeaderCellDef>Price</th><td mat-cell *matCellDef="let i">{{ i.price | currency:'INR' }}</td></ng-container>
          <ng-container matColumnDef="stockValue"><th mat-header-cell *matHeaderCellDef>Stock Value</th><td mat-cell *matCellDef="let i">{{ i.stockValue | currency:'INR' }}</td></ng-container>
          <ng-container matColumnDef="status"><th mat-header-cell *matHeaderCellDef>Status</th>
            <td mat-cell *matCellDef="let i">
              @if (i.isLowStock) {
                <span class="status-badge low">Low Stock</span>
              } @else {
                <span class="status-badge ok">In Stock</span>
              }
            </td>
          </ng-container>
          <tr mat-header-row *matHeaderRowDef="columns"></tr>
          <tr mat-row *matRowDef="let row; columns: columns;" [class.low-stock-row]="row.isLowStock"></tr>
        </table>
      </mat-card-content>
    </mat-card>
  `,
  styles: [`
    .toolbar { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; flex-wrap: wrap; gap: 16px; }
    .full-width { width: 100%; }
    .low-stock { color: #f44336; font-weight: bold; }
    .low-stock-row { background: #fff3f3; }
    .warn-icon { font-size: 16px; width: 16px; height: 16px; vertical-align: middle; color: #ff9800; margin-left: 4px; }
    .status-badge { padding: 4px 12px; border-radius: 12px; font-size: 12px; font-weight: 500; }
    .status-badge.low { background: #ffebee; color: #c62828; }
    .status-badge.ok { background: #e8f5e9; color: #2e7d32; }
  `]
})
export class InventoryComponent implements OnInit {
  inventory: InventoryReport[] = [];
  columns = ['productName', 'barcode', 'categoryName', 'stock', 'price', 'stockValue', 'status'];
  threshold = 10;

  get lowStockCount(): number { return this.inventory.filter(i => i.isLowStock).length; }
  get totalValue(): number { return this.inventory.reduce((sum, i) => sum + i.stockValue, 0); }

  constructor(private productService: ProductService) {}

  ngOnInit(): void { this.load(); }

  load(): void {
    this.productService.getInventoryReport(this.threshold).subscribe(i => this.inventory = i);
  }
}
