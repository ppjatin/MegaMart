import { Component, OnInit } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDividerModule } from '@angular/material/divider';
import { MatChipsModule } from '@angular/material/chips';
import { DashboardService } from '../services/dashboard.service';
import { DashboardData } from '../models/models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule, CurrencyPipe, DatePipe,
    MatCardModule, MatIconModule, MatTableModule,
    MatProgressSpinnerModule, MatDividerModule, MatChipsModule
  ],
  template: `
    @if (loading) {
      <div class="loading-container">
        <mat-spinner diameter="48"></mat-spinner>
      </div>
    } @else if (data) {
      <div class="dashboard">
        <h2 class="page-title">
          <mat-icon>dashboard</mat-icon>
          Dashboard
        </h2>

        <!-- Summary Cards Row -->
        <div class="summary-cards">
          <mat-card class="summary-card today-sales">
            <div class="card-content">
              <div class="card-icon">
                <mat-icon>monetization_on</mat-icon>
              </div>
              <div class="card-info">
                <span class="card-label">Today's Sales</span>
                <span class="card-value">{{ data.salesActivity.todayNetSales | currency:'INR':'symbol':'1.0-0' }}</span>
                <span class="card-sub">{{ data.salesActivity.todayTransactions }} transactions</span>
              </div>
            </div>
          </mat-card>

          <mat-card class="summary-card monthly-sales">
            <div class="card-content">
              <div class="card-icon">
                <mat-icon>trending_up</mat-icon>
              </div>
              <div class="card-info">
                <span class="card-label">Monthly Sales</span>
                <span class="card-value">{{ data.salesActivity.monthlySales | currency:'INR':'symbol':'1.0-0' }}</span>
                <span class="card-sub">{{ data.salesActivity.monthlyTransactions }} transactions</span>
              </div>
            </div>
          </mat-card>

          <mat-card class="summary-card total-products">
            <div class="card-content">
              <div class="card-icon">
                <mat-icon>inventory_2</mat-icon>
              </div>
              <div class="card-info">
                <span class="card-label">Total Products</span>
                <span class="card-value">{{ data.inventorySummary.totalProducts }}</span>
                <span class="card-sub">{{ data.inventorySummary.totalCategories }} categories</span>
              </div>
            </div>
          </mat-card>

          <mat-card class="summary-card total-customers">
            <div class="card-content">
              <div class="card-icon">
                <mat-icon>people</mat-icon>
              </div>
              <div class="card-info">
                <span class="card-label">Total Customers</span>
                <span class="card-value">{{ data.inventorySummary.totalCustomers }}</span>
                <span class="card-sub">{{ data.inventorySummary.totalSuppliers }} suppliers</span>
              </div>
            </div>
          </mat-card>
        </div>

        <!-- Inventory Alert Cards -->
        <div class="alert-cards">
          <mat-card class="alert-card low-stock">
            <div class="alert-content">
              <mat-icon>warning</mat-icon>
              <div>
                <span class="alert-value">{{ data.inventorySummary.lowStockItems }}</span>
                <span class="alert-label">Low Stock Items</span>
              </div>
            </div>
          </mat-card>

          <mat-card class="alert-card out-of-stock">
            <div class="alert-content">
              <mat-icon>error</mat-icon>
              <div>
                <span class="alert-value">{{ data.inventorySummary.outOfStockItems }}</span>
                <span class="alert-label">Out of Stock</span>
              </div>
            </div>
          </mat-card>

          <mat-card class="alert-card stock-value">
            <div class="alert-content">
              <mat-icon>account_balance_wallet</mat-icon>
              <div>
                <span class="alert-value">{{ data.inventorySummary.totalStockValue | currency:'INR':'symbol':'1.0-0' }}</span>
                <span class="alert-label">Total Stock Value</span>
              </div>
            </div>
          </mat-card>

          <mat-card class="alert-card discount-given">
            <div class="alert-content">
              <mat-icon>local_offer</mat-icon>
              <div>
                <span class="alert-value">{{ data.salesActivity.todayDiscount | currency:'INR':'symbol':'1.0-0' }}</span>
                <span class="alert-label">Today's Discount</span>
              </div>
            </div>
          </mat-card>
        </div>

        <!-- Middle Section: Top Products + Category Sales -->
        <div class="middle-section">
          <mat-card class="section-card">
            <mat-card-header>
              <mat-icon mat-card-avatar class="section-icon">star</mat-icon>
              <mat-card-title>Top Selling Products</mat-card-title>
              <mat-card-subtitle>This month</mat-card-subtitle>
            </mat-card-header>
            <mat-card-content>
              @if (data.topSellingProducts.length === 0) {
                <p class="no-data">No sales data this month</p>
              } @else {
                <table mat-table [dataSource]="data.topSellingProducts" class="top-products-table">
                  <ng-container matColumnDef="rank">
                    <th mat-header-cell *matHeaderCellDef>#</th>
                    <td mat-cell *matCellDef="let item; let i = index">
                      <span class="rank-badge" [class]="'rank-' + (i + 1)">{{ i + 1 }}</span>
                    </td>
                  </ng-container>
                  <ng-container matColumnDef="product">
                    <th mat-header-cell *matHeaderCellDef>Product</th>
                    <td mat-cell *matCellDef="let item">
                      <div class="product-cell">
                        <span class="product-name">{{ item.productName }}</span>
                        <span class="product-category">{{ item.categoryName }}</span>
                      </div>
                    </td>
                  </ng-container>
                  <ng-container matColumnDef="sold">
                    <th mat-header-cell *matHeaderCellDef>Qty Sold</th>
                    <td mat-cell *matCellDef="let item">
                      <span class="qty-badge">{{ item.totalQuantitySold }}</span>
                    </td>
                  </ng-container>
                  <ng-container matColumnDef="revenue">
                    <th mat-header-cell *matHeaderCellDef>Revenue</th>
                    <td mat-cell *matCellDef="let item">{{ item.totalRevenue | currency:'INR':'symbol':'1.0-0' }}</td>
                  </ng-container>
                  <tr mat-header-row *matHeaderRowDef="['rank', 'product', 'sold', 'revenue']"></tr>
                  <tr mat-row *matRowDef="let row; columns: ['rank', 'product', 'sold', 'revenue'];"></tr>
                </table>
              }
            </mat-card-content>
          </mat-card>

          <mat-card class="section-card">
            <mat-card-header>
              <mat-icon mat-card-avatar class="section-icon">category</mat-icon>
              <mat-card-title>Category Sales</mat-card-title>
              <mat-card-subtitle>This month</mat-card-subtitle>
            </mat-card-header>
            <mat-card-content>
              @if (data.categoryWiseSales.length === 0) {
                <p class="no-data">No categories found</p>
              } @else {
                <div class="category-list">
                  @for (cat of data.categoryWiseSales; track cat.categoryName) {
                    <div class="category-item">
                      <div class="category-header">
                        <span class="category-name">{{ cat.categoryName }}</span>
                        <span class="category-sales">{{ cat.totalSales | currency:'INR':'symbol':'1.0-0' }}</span>
                      </div>
                      <div class="category-bar-bg">
                        <div class="category-bar" [style.width.%]="getCategoryPercent(cat.totalSales)"></div>
                      </div>
                      <span class="category-products">{{ cat.productCount }} products</span>
                    </div>
                  }
                </div>
              }
            </mat-card-content>
          </mat-card>
        </div>

        <!-- Sales Trend -->
        @if (data.salesTrend.length > 0) {
          <mat-card class="section-card trend-card">
            <mat-card-header>
              <mat-icon mat-card-avatar class="section-icon">show_chart</mat-icon>
              <mat-card-title>Sales Trend</mat-card-title>
              <mat-card-subtitle>Last 7 days</mat-card-subtitle>
            </mat-card-header>
            <mat-card-content>
              <div class="trend-chart">
                @for (day of data.salesTrend; track day.date) {
                  <div class="trend-bar-group">
                    <div class="trend-value">{{ day.totalSales | currency:'INR':'symbol':'1.0-0' }}</div>
                    <div class="trend-bar" [style.height.%]="getTrendPercent(day.totalSales)"></div>
                    <div class="trend-label">{{ day.date | date:'EEE' }}</div>
                    <div class="trend-txn">{{ day.transactions }} txn</div>
                  </div>
                }
              </div>
            </mat-card-content>
          </mat-card>
        }

        <!-- Recent Sales -->
        <mat-card class="section-card">
          <mat-card-header>
            <mat-icon mat-card-avatar class="section-icon">receipt_long</mat-icon>
            <mat-card-title>Recent Sales</mat-card-title>
            <mat-card-subtitle>Latest 10 transactions</mat-card-subtitle>
          </mat-card-header>
          <mat-card-content>
            @if (data.recentSales.length === 0) {
              <p class="no-data">No sales recorded yet</p>
            } @else {
              <table mat-table [dataSource]="data.recentSales" class="recent-sales-table">
                <ng-container matColumnDef="id">
                  <th mat-header-cell *matHeaderCellDef>Invoice #</th>
                  <td mat-cell *matCellDef="let sale">#{{ sale.id }}</td>
                </ng-container>
                <ng-container matColumnDef="customer">
                  <th mat-header-cell *matHeaderCellDef>Customer</th>
                  <td mat-cell *matCellDef="let sale">{{ sale.customerName }}</td>
                </ng-container>
                <ng-container matColumnDef="items">
                  <th mat-header-cell *matHeaderCellDef>Items</th>
                  <td mat-cell *matCellDef="let sale">{{ sale.itemCount }}</td>
                </ng-container>
                <ng-container matColumnDef="amount">
                  <th mat-header-cell *matHeaderCellDef>Amount</th>
                  <td mat-cell *matCellDef="let sale" class="amount-cell">{{ sale.netAmount | currency:'INR':'symbol':'1.2-2' }}</td>
                </ng-container>
                <ng-container matColumnDef="date">
                  <th mat-header-cell *matHeaderCellDef>Date & Time</th>
                  <td mat-cell *matCellDef="let sale">{{ sale.createdAt | date:'dd MMM yyyy, hh:mm a' }}</td>
                </ng-container>
                <tr mat-header-row *matHeaderRowDef="['id', 'customer', 'items', 'amount', 'date']"></tr>
                <tr mat-row *matRowDef="let row; columns: ['id', 'customer', 'items', 'amount', 'date'];"></tr>
              </table>
            }
          </mat-card-content>
        </mat-card>
      </div>
    }
  `,
  styles: [`
    .loading-container {
      display: flex;
      justify-content: center;
      align-items: center;
      height: 400px;
    }

    .dashboard {
      max-width: 1400px;
      margin: 0 auto;
    }

    .page-title {
      display: flex;
      align-items: center;
      gap: 8px;
      margin: 0 0 24px 0;
      font-size: 24px;
      font-weight: 500;
      color: #1a237e;
    }

    /* Summary Cards */
    .summary-cards {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 16px;
      margin-bottom: 16px;
    }

    .summary-card {
      border-radius: 12px !important;
      overflow: hidden;
    }

    .summary-card .card-content {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 20px;
    }

    .card-icon {
      width: 56px;
      height: 56px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .card-icon mat-icon {
      font-size: 28px;
      width: 28px;
      height: 28px;
      color: white;
    }

    .today-sales .card-icon { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); }
    .monthly-sales .card-icon { background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); }
    .total-products .card-icon { background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%); }
    .total-customers .card-icon { background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%); }

    .card-info {
      display: flex;
      flex-direction: column;
    }

    .card-label {
      font-size: 13px;
      color: #666;
      font-weight: 500;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .card-value {
      font-size: 24px;
      font-weight: 700;
      color: #1a237e;
      line-height: 1.3;
    }

    .card-sub {
      font-size: 12px;
      color: #999;
    }

    /* Alert Cards */
    .alert-cards {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 16px;
      margin-bottom: 24px;
    }

    .alert-card {
      border-radius: 12px !important;
    }

    .alert-content {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 16px 20px;
    }

    .alert-content mat-icon {
      font-size: 32px;
      width: 32px;
      height: 32px;
    }

    .low-stock .alert-content mat-icon { color: #ff9800; }
    .out-of-stock .alert-content mat-icon { color: #f44336; }
    .stock-value .alert-content mat-icon { color: #2196f3; }
    .discount-given .alert-content mat-icon { color: #9c27b0; }

    .alert-value {
      font-size: 22px;
      font-weight: 700;
      color: #333;
      display: block;
    }

    .alert-label {
      font-size: 12px;
      color: #888;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    /* Middle Section */
    .middle-section {
      display: grid;
      grid-template-columns: 1.2fr 0.8fr;
      gap: 16px;
      margin-bottom: 16px;
    }

    .section-card {
      border-radius: 12px !important;
      margin-bottom: 16px;
    }

    .section-icon {
      background: #1a237e !important;
      color: white !important;
    }

    /* Top Products Table */
    .top-products-table {
      width: 100%;
    }

    .rank-badge {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 28px;
      height: 28px;
      border-radius: 50%;
      font-weight: 700;
      font-size: 13px;
      color: white;
      background: #bbb;
    }

    .rank-1 { background: linear-gradient(135deg, #f5af19, #f12711); }
    .rank-2 { background: linear-gradient(135deg, #a8a8a8, #6d6d6d); }
    .rank-3 { background: linear-gradient(135deg, #cd7f32, #a0522d); }

    .product-cell {
      display: flex;
      flex-direction: column;
    }

    .product-name {
      font-weight: 500;
      color: #333;
    }

    .product-category {
      font-size: 12px;
      color: #999;
    }

    .qty-badge {
      background: #e3f2fd;
      color: #1565c0;
      padding: 4px 12px;
      border-radius: 16px;
      font-weight: 600;
      font-size: 13px;
    }

    /* Category Sales */
    .category-list {
      display: flex;
      flex-direction: column;
      gap: 16px;
      padding: 8px 0;
    }

    .category-item {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .category-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .category-name {
      font-weight: 500;
      color: #333;
      font-size: 14px;
    }

    .category-sales {
      font-weight: 600;
      color: #1a237e;
      font-size: 14px;
    }

    .category-bar-bg {
      height: 8px;
      background: #e8eaf6;
      border-radius: 4px;
      overflow: hidden;
    }

    .category-bar {
      height: 100%;
      background: linear-gradient(90deg, #1a237e, #3f51b5);
      border-radius: 4px;
      min-width: 4px;
      transition: width 0.5s ease;
    }

    .category-products {
      font-size: 12px;
      color: #999;
    }

    /* Sales Trend */
    .trend-card {
      margin-bottom: 16px;
    }

    .trend-chart {
      display: flex;
      align-items: flex-end;
      justify-content: space-around;
      height: 220px;
      padding: 16px 0;
      gap: 8px;
    }

    .trend-bar-group {
      display: flex;
      flex-direction: column;
      align-items: center;
      flex: 1;
      height: 100%;
      justify-content: flex-end;
    }

    .trend-value {
      font-size: 11px;
      color: #666;
      font-weight: 500;
      margin-bottom: 4px;
      white-space: nowrap;
    }

    .trend-bar {
      width: 40px;
      background: linear-gradient(180deg, #1a237e 0%, #3f51b5 100%);
      border-radius: 6px 6px 0 0;
      min-height: 8px;
      transition: height 0.5s ease;
    }

    .trend-label {
      font-size: 12px;
      color: #666;
      margin-top: 8px;
      font-weight: 500;
    }

    .trend-txn {
      font-size: 10px;
      color: #999;
    }

    /* Recent Sales Table */
    .recent-sales-table {
      width: 100%;
    }

    .amount-cell {
      font-weight: 600;
      color: #1a237e;
    }

    .no-data {
      text-align: center;
      color: #999;
      padding: 32px 0;
      font-size: 14px;
    }

    /* Responsive */
    @media (max-width: 1200px) {
      .summary-cards, .alert-cards {
        grid-template-columns: repeat(2, 1fr);
      }
      .middle-section {
        grid-template-columns: 1fr;
      }
    }

    @media (max-width: 600px) {
      .summary-cards, .alert-cards {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class DashboardComponent implements OnInit {
  data: DashboardData | null = null;
  loading = true;
  private maxCategorySales = 0;
  private maxTrendSales = 0;

  constructor(private dashboardService: DashboardService) {}

  ngOnInit(): void {
    this.dashboardService.getDashboard().subscribe({
      next: (data) => {
        this.data = data;
        this.maxCategorySales = Math.max(...data.categoryWiseSales.map(c => c.totalSales), 1);
        this.maxTrendSales = Math.max(...data.salesTrend.map(t => t.totalSales), 1);
        this.loading = false;
      },
      error: () => {
        this.data = {
          salesActivity: { todaySales: 0, todayTransactions: 0, todayDiscount: 0, todayNetSales: 0, monthlySales: 0, monthlyTransactions: 0 },
          inventorySummary: { totalProducts: 0, totalCategories: 0, lowStockItems: 0, outOfStockItems: 0, totalStockValue: 0, totalCustomers: 0, totalSuppliers: 0 },
          topSellingProducts: [],
          recentSales: [],
          categoryWiseSales: [],
          salesTrend: []
        };
        this.loading = false;
      }
    });
  }

  getCategoryPercent(sales: number): number {
    return (sales / this.maxCategorySales) * 100;
  }

  getTrendPercent(sales: number): number {
    return (sales / this.maxTrendSales) * 80;
  }
}
