import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatTabsModule } from '@angular/material/tabs';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { SaleService } from '../services/sale.service';
import { ProductService } from '../services/product.service';
import { SalesReport, InventoryReport } from '../models/models';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [
    CommonModule, FormsModule, MatCardModule, MatTableModule, MatButtonModule,
    MatIconModule, MatFormFieldModule, MatInputModule, MatTabsModule,
    MatSelectModule, MatDatepickerModule, MatNativeDateModule
  ],
  template: `
    <mat-card>
      <mat-card-header>
        <mat-card-title><mat-icon>bar_chart</mat-icon> Reports</mat-card-title>
      </mat-card-header>
      <mat-card-content>
        <mat-tab-group>
          <!-- Daily Sales Report -->
          <mat-tab label="Daily Sales">
            <div class="tab-content">
              <div class="filter-row">
                <mat-form-field appearance="outline">
                  <mat-label>Select Date</mat-label>
                  <input matInput [matDatepicker]="dailyPicker" [(ngModel)]="dailyDate">
                  <mat-datepicker-toggle matSuffix [for]="dailyPicker"></mat-datepicker-toggle>
                  <mat-datepicker #dailyPicker></mat-datepicker>
                </mat-form-field>
                <button mat-raised-button color="primary" (click)="loadDailyReport()">
                  <mat-icon>search</mat-icon> Generate
                </button>
              </div>
              @if (dailyReport.length > 0) {
                <div class="summary-cards">
                  <mat-card class="stat-card">
                    <h4>Transactions</h4>
                    <h2>{{ dailyReport[0].totalTransactions }}</h2>
                  </mat-card>
                  <mat-card class="stat-card">
                    <h4>Total Sales</h4>
                    <h2>{{ dailyReport[0].totalSales | currency:'INR' }}</h2>
                  </mat-card>
                  <mat-card class="stat-card">
                    <h4>Net Sales</h4>
                    <h2>{{ dailyReport[0].netSales | currency:'INR' }}</h2>
                  </mat-card>
                </div>
              } @else {
                <p class="no-data">No data for selected date. Click Generate to load.</p>
              }
            </div>
          </mat-tab>

          <!-- Monthly Sales Report -->
          <mat-tab label="Monthly Sales">
            <div class="tab-content">
              <div class="filter-row">
                <mat-form-field appearance="outline">
                  <mat-label>Year</mat-label>
                  <input matInput type="number" [(ngModel)]="selectedYear">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Month</mat-label>
                  <mat-select [(ngModel)]="selectedMonth">
                    @for (m of months; track m.value) {
                      <mat-option [value]="m.value">{{ m.label }}</mat-option>
                    }
                  </mat-select>
                </mat-form-field>
                <button mat-raised-button color="primary" (click)="loadMonthlyReport()">
                  <mat-icon>search</mat-icon> Generate
                </button>
              </div>
              @if (monthlyReport.length > 0) {
                <div class="summary-cards">
                  <mat-card class="stat-card">
                    <h4>Total Transactions</h4>
                    <h2>{{ monthlyTotalTransactions }}</h2>
                  </mat-card>
                  <mat-card class="stat-card">
                    <h4>Total Sales</h4>
                    <h2>{{ monthlyTotalSales | currency:'INR' }}</h2>
                  </mat-card>
                  <mat-card class="stat-card">
                    <h4>Net Sales</h4>
                    <h2>{{ monthlyNetSales | currency:'INR' }}</h2>
                  </mat-card>
                </div>
                <table mat-table [dataSource]="monthlyReport" class="full-width">
                  <ng-container matColumnDef="date"><th mat-header-cell *matHeaderCellDef>Date</th><td mat-cell *matCellDef="let r">{{ r.date | date:'mediumDate' }}</td></ng-container>
                  <ng-container matColumnDef="totalTransactions"><th mat-header-cell *matHeaderCellDef>Transactions</th><td mat-cell *matCellDef="let r">{{ r.totalTransactions }}</td></ng-container>
                  <ng-container matColumnDef="totalSales"><th mat-header-cell *matHeaderCellDef>Sales</th><td mat-cell *matCellDef="let r">{{ r.totalSales | currency:'INR' }}</td></ng-container>
                  <ng-container matColumnDef="totalDiscount"><th mat-header-cell *matHeaderCellDef>Discount</th><td mat-cell *matCellDef="let r">{{ r.totalDiscount | currency:'INR' }}</td></ng-container>
                  <ng-container matColumnDef="totalGst"><th mat-header-cell *matHeaderCellDef>GST</th><td mat-cell *matCellDef="let r">{{ r.totalGst | currency:'INR' }}</td></ng-container>
                  <ng-container matColumnDef="netSales"><th mat-header-cell *matHeaderCellDef>Net Sales</th><td mat-cell *matCellDef="let r">{{ r.netSales | currency:'INR' }}</td></ng-container>
                  <tr mat-header-row *matHeaderRowDef="monthlyColumns"></tr>
                  <tr mat-row *matRowDef="let row; columns: monthlyColumns;"></tr>
                </table>
              } @else {
                <p class="no-data">No data. Select year/month and click Generate.</p>
              }
            </div>
          </mat-tab>

          <!-- Inventory Report -->
          <mat-tab label="Inventory Report">
            <div class="tab-content">
              <button mat-raised-button color="primary" (click)="loadInventoryReport()">
                <mat-icon>refresh</mat-icon> Load Report
              </button>
              @if (inventoryReport.length > 0) {
                <div class="summary-cards" style="margin-top: 16px;">
                  <mat-card class="stat-card">
                    <h4>Total Products</h4>
                    <h2>{{ inventoryReport.length }}</h2>
                  </mat-card>
                  <mat-card class="stat-card warn">
                    <h4>Low Stock Items</h4>
                    <h2>{{ inventoryLowStock }}</h2>
                  </mat-card>
                  <mat-card class="stat-card">
                    <h4>Total Stock Value</h4>
                    <h2>{{ inventoryTotalValue | currency:'INR' }}</h2>
                  </mat-card>
                </div>
                <table mat-table [dataSource]="inventoryReport" class="full-width" style="margin-top: 16px;">
                  <ng-container matColumnDef="productName"><th mat-header-cell *matHeaderCellDef>Product</th><td mat-cell *matCellDef="let i">{{ i.productName }}</td></ng-container>
                  <ng-container matColumnDef="barcode"><th mat-header-cell *matHeaderCellDef>Barcode</th><td mat-cell *matCellDef="let i">{{ i.barcode }}</td></ng-container>
                  <ng-container matColumnDef="categoryName"><th mat-header-cell *matHeaderCellDef>Category</th><td mat-cell *matCellDef="let i">{{ i.categoryName }}</td></ng-container>
                  <ng-container matColumnDef="stock"><th mat-header-cell *matHeaderCellDef>Stock</th>
                    <td mat-cell *matCellDef="let i" [class.low-stock]="i.isLowStock">{{ i.stock }}</td>
                  </ng-container>
                  <ng-container matColumnDef="stockValue"><th mat-header-cell *matHeaderCellDef>Value</th><td mat-cell *matCellDef="let i">{{ i.stockValue | currency:'INR' }}</td></ng-container>
                  <tr mat-header-row *matHeaderRowDef="['productName','barcode','categoryName','stock','stockValue']"></tr>
                  <tr mat-row *matRowDef="let row; columns: ['productName','barcode','categoryName','stock','stockValue'];" [class.low-stock-row]="row.isLowStock"></tr>
                </table>
              }
            </div>
          </mat-tab>
        </mat-tab-group>
      </mat-card-content>
    </mat-card>
  `,
  styles: [`
    .tab-content { padding: 24px 0; }
    .filter-row { display: flex; gap: 16px; align-items: center; flex-wrap: wrap; }
    .summary-cards { display: flex; gap: 16px; margin: 16px 0; }
    .stat-card { text-align: center; flex: 1; padding: 16px; }
    .stat-card h4 { margin: 0; color: #666; font-size: 14px; }
    .stat-card h2 { margin: 8px 0 0; color: #1a237e; }
    .stat-card.warn h2 { color: #f44336; }
    .full-width { width: 100%; }
    .no-data { text-align: center; padding: 40px; color: #999; }
    .low-stock { color: #f44336; font-weight: bold; }
    .low-stock-row { background: #fff3f3; }
    .monthlyColumns { }
  `]
})
export class ReportsComponent {
  // Daily
  dailyDate: Date = new Date();
  dailyReport: SalesReport[] = [];

  // Monthly
  selectedYear = new Date().getFullYear();
  selectedMonth = new Date().getMonth() + 1;
  monthlyReport: SalesReport[] = [];
  monthlyColumns = ['date', 'totalTransactions', 'totalSales', 'totalDiscount', 'totalGst', 'netSales'];
  months = [
    { value: 1, label: 'January' }, { value: 2, label: 'February' }, { value: 3, label: 'March' },
    { value: 4, label: 'April' }, { value: 5, label: 'May' }, { value: 6, label: 'June' },
    { value: 7, label: 'July' }, { value: 8, label: 'August' }, { value: 9, label: 'September' },
    { value: 10, label: 'October' }, { value: 11, label: 'November' }, { value: 12, label: 'December' }
  ];

  // Inventory
  inventoryReport: InventoryReport[] = [];

  get monthlyTotalTransactions(): number { return this.monthlyReport.reduce((s, r) => s + r.totalTransactions, 0); }
  get monthlyTotalSales(): number { return this.monthlyReport.reduce((s, r) => s + r.totalSales, 0); }
  get monthlyNetSales(): number { return this.monthlyReport.reduce((s, r) => s + r.netSales, 0); }
  get inventoryLowStock(): number { return this.inventoryReport.filter(i => i.isLowStock).length; }
  get inventoryTotalValue(): number { return this.inventoryReport.reduce((s, i) => s + i.stockValue, 0); }

  constructor(private saleService: SaleService, private productService: ProductService) {}

  loadDailyReport(): void {
    const d = this.dailyDate;
    const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    this.saleService.getDailyReport(dateStr).subscribe(r => this.dailyReport = r);
  }

  loadMonthlyReport(): void {
    this.saleService.getMonthlyReport(this.selectedYear, this.selectedMonth)
      .subscribe(r => this.monthlyReport = r);
  }

  loadInventoryReport(): void {
    this.productService.getInventoryReport().subscribe(r => this.inventoryReport = r);
  }
}
