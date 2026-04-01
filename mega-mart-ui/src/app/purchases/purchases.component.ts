import { Component, OnInit } from '@angular/core';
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
import { MatDividerModule } from '@angular/material/divider';
import { MatChipsModule } from '@angular/material/chips';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { PurchaseService } from '../services/purchase.service';
import { ProductService } from '../services/product.service';
import { SupplierService } from '../services/supplier.service';
import { Purchase, Product, Supplier, SupplierLedger } from '../models/models';

interface PurchaseCartItem {
  product: Product;
  quantity: number;
  costPrice: number;
  total: number;
}

@Component({
  selector: 'app-purchases',
  standalone: true,
  imports: [
    CommonModule, FormsModule, MatCardModule, MatTableModule, MatButtonModule,
    MatIconModule, MatFormFieldModule, MatInputModule, MatTabsModule,
    MatSelectModule, MatDividerModule, MatChipsModule, MatExpansionModule,
    MatSnackBarModule, MatDialogModule
  ],
  template: `
    <mat-card>
      <mat-card-header>
        <mat-card-title><mat-icon>local_shipping</mat-icon> Purchase Management</mat-card-title>
      </mat-card-header>
      <mat-card-content>
        <mat-tab-group [(selectedIndex)]="activeTab">

          <!-- New Purchase Tab -->
          <mat-tab label="New Purchase">
            <div class="tab-content">
              <div class="form-row">
                <mat-form-field appearance="outline" class="field-lg">
                  <mat-label>Select Supplier</mat-label>
                  <mat-select [(ngModel)]="selectedSupplierId">
                    @for (s of suppliers; track s.id) {
                      <mat-option [value]="s.id">{{ s.name }} - {{ s.phone }}</mat-option>
                    }
                  </mat-select>
                </mat-form-field>
              </div>

              <div class="form-row">
                <mat-form-field appearance="outline" class="field-lg">
                  <mat-label>Select Product</mat-label>
                  <mat-select [(ngModel)]="selectedProductId">
                    @for (p of products; track p.id) {
                      <mat-option [value]="p.id">{{ p.name }} - {{ p.barcode }}</mat-option>
                    }
                  </mat-select>
                </mat-form-field>
                <mat-form-field appearance="outline" class="field-sm">
                  <mat-label>Qty</mat-label>
                  <input matInput type="number" [(ngModel)]="newQty" min="1">
                </mat-form-field>
                <mat-form-field appearance="outline" class="field-sm">
                  <mat-label>Cost Price</mat-label>
                  <input matInput type="number" [(ngModel)]="newCostPrice" min="0" step="0.01">
                </mat-form-field>
                <button mat-raised-button color="primary" (click)="addItemToCart()" [disabled]="!selectedProductId || newQty < 1 || newCostPrice < 0">
                  <mat-icon>add</mat-icon> Add
                </button>
              </div>

              @if (purchaseCart.length > 0) {
                <table mat-table [dataSource]="purchaseCart" class="full-width">
                  <ng-container matColumnDef="product"><th mat-header-cell *matHeaderCellDef>Product</th><td mat-cell *matCellDef="let item">{{ item.product.name }}</td></ng-container>
                  <ng-container matColumnDef="barcode"><th mat-header-cell *matHeaderCellDef>Barcode</th><td mat-cell *matCellDef="let item">{{ item.product.barcode }}</td></ng-container>
                  <ng-container matColumnDef="qty"><th mat-header-cell *matHeaderCellDef>Qty</th><td mat-cell *matCellDef="let item">{{ item.quantity }}</td></ng-container>
                  <ng-container matColumnDef="cost"><th mat-header-cell *matHeaderCellDef>Cost Price</th><td mat-cell *matCellDef="let item">{{ item.costPrice | currency:'INR' }}</td></ng-container>
                  <ng-container matColumnDef="total"><th mat-header-cell *matHeaderCellDef>Total</th><td mat-cell *matCellDef="let item">{{ item.total | currency:'INR' }}</td></ng-container>
                  <ng-container matColumnDef="actions"><th mat-header-cell *matHeaderCellDef></th>
                    <td mat-cell *matCellDef="let item; let i = index">
                      <button mat-icon-button color="warn" (click)="removeCartItem(i)"><mat-icon>delete</mat-icon></button>
                    </td>
                  </ng-container>
                  <tr mat-header-row *matHeaderRowDef="['product','barcode','qty','cost','total','actions']"></tr>
                  <tr mat-row *matRowDef="let row; columns: ['product','barcode','qty','cost','total','actions'];"></tr>
                </table>

                <div class="purchase-summary">
                  <div class="summary-total">Total: {{ purchaseCartTotal | currency:'INR' }}</div>
                  <mat-form-field appearance="outline" class="field-lg">
                    <mat-label>Notes (optional)</mat-label>
                    <input matInput [(ngModel)]="purchaseNotes">
                  </mat-form-field>
                  <button mat-raised-button color="primary" (click)="createPurchase()" [disabled]="!selectedSupplierId" class="save-btn">
                    <mat-icon>save</mat-icon> Save Purchase
                  </button>
                </div>
              }
            </div>
          </mat-tab>

          <!-- All Purchases Tab -->
          <mat-tab label="All Purchases">
            <div class="tab-content">
              <div class="form-row">
                <mat-form-field appearance="outline" class="field-lg">
                  <mat-label>Filter by Supplier</mat-label>
                  <mat-select [(ngModel)]="filterSupplierId" (ngModelChange)="loadPurchases()">
                    <mat-option [value]="0">All Suppliers</mat-option>
                    @for (s of suppliers; track s.id) {
                      <mat-option [value]="s.id">{{ s.name }}</mat-option>
                    }
                  </mat-select>
                </mat-form-field>
              </div>

              @for (purchase of purchases; track purchase.id) {
                <mat-expansion-panel class="purchase-panel">
                  <mat-expansion-panel-header>
                    <mat-panel-title>
                      <span class="panel-id">#{{ purchase.id }}</span>
                      <span>{{ purchase.supplierName }}</span>
                    </mat-panel-title>
                    <mat-panel-description>
                      <span class="panel-amount">{{ purchase.totalAmount | currency:'INR' }}</span>
                      <span class="status-chip" [class]="purchase.status.toLowerCase()">{{ purchase.status }}</span>
                      <span class="panel-date">{{ purchase.createdAt | date:'dd MMM yyyy' }}</span>
                    </mat-panel-description>
                  </mat-expansion-panel-header>

                  <div class="purchase-detail">
                    <h4>Items</h4>
                    <table mat-table [dataSource]="purchase.items" class="full-width detail-table">
                      <ng-container matColumnDef="product"><th mat-header-cell *matHeaderCellDef>Product</th><td mat-cell *matCellDef="let i">{{ i.productName }}</td></ng-container>
                      <ng-container matColumnDef="qty"><th mat-header-cell *matHeaderCellDef>Bought</th><td mat-cell *matCellDef="let i">{{ i.quantity }}</td></ng-container>
                      <ng-container matColumnDef="cost"><th mat-header-cell *matHeaderCellDef>Cost</th><td mat-cell *matCellDef="let i">{{ i.costPrice | currency:'INR' }}</td></ng-container>
                      <ng-container matColumnDef="total"><th mat-header-cell *matHeaderCellDef>Total</th><td mat-cell *matCellDef="let i">{{ i.total | currency:'INR' }}</td></ng-container>
                      <ng-container matColumnDef="sold"><th mat-header-cell *matHeaderCellDef>Sold</th>
                        <td mat-cell *matCellDef="let i">
                          <span class="sold-badge">{{ i.quantitySold }}</span>
                        </td>
                      </ng-container>
                      <ng-container matColumnDef="remaining"><th mat-header-cell *matHeaderCellDef>Remaining</th>
                        <td mat-cell *matCellDef="let i" [class.low-qty]="i.quantityRemaining > 0">
                          {{ i.quantityRemaining }}
                        </td>
                      </ng-container>
                      <tr mat-header-row *matHeaderRowDef="['product','qty','cost','total','sold','remaining']"></tr>
                      <tr mat-row *matRowDef="let row; columns: ['product','qty','cost','total','sold','remaining'];"></tr>
                    </table>

                    <mat-divider style="margin: 16px 0;"></mat-divider>

                    <div class="payment-section">
                      <div class="payment-summary">
                        <div><strong>Total:</strong> {{ purchase.totalAmount | currency:'INR' }}</div>
                        <div class="paid"><strong>Paid:</strong> {{ purchase.paidAmount | currency:'INR' }}</div>
                        <div class="balance"><strong>Balance:</strong> {{ purchase.balanceAmount | currency:'INR' }}</div>
                      </div>

                      @if (purchase.payments.length > 0) {
                        <h4>Payment History</h4>
                        @for (pay of purchase.payments; track pay.id) {
                          <div class="payment-entry">
                            <span class="pay-amount">{{ pay.amount | currency:'INR' }}</span>
                            <span class="pay-method">{{ pay.paymentMethod }}</span>
                            <span class="pay-date">{{ pay.paidAt | date:'dd MMM yyyy, hh:mm a' }}</span>
                            @if (pay.notes) { <span class="pay-note">{{ pay.notes }}</span> }
                          </div>
                        }
                      }

                      @if (purchase.balanceAmount > 0) {
                        <div class="add-payment-form">
                          <mat-form-field appearance="outline" class="field-sm">
                            <mat-label>Amount</mat-label>
                            <input matInput type="number" [(ngModel)]="paymentAmounts[purchase.id]" min="0.01" [max]="purchase.balanceAmount">
                          </mat-form-field>
                          <mat-form-field appearance="outline" class="field-sm">
                            <mat-label>Method</mat-label>
                            <mat-select [(ngModel)]="paymentMethods[purchase.id]">
                              <mat-option value="Cash">Cash</mat-option>
                              <mat-option value="UPI">UPI</mat-option>
                              <mat-option value="Bank Transfer">Bank Transfer</mat-option>
                            </mat-select>
                          </mat-form-field>
                          <mat-form-field appearance="outline" class="field-sm">
                            <mat-label>Note</mat-label>
                            <input matInput [(ngModel)]="paymentNotes[purchase.id]">
                          </mat-form-field>
                          <button mat-raised-button color="accent" (click)="makePayment(purchase.id)">
                            <mat-icon>payment</mat-icon> Pay
                          </button>
                        </div>
                      }
                    </div>
                  </div>
                </mat-expansion-panel>
              }

              @if (purchases.length === 0) {
                <p class="no-data">No purchases found.</p>
              }
            </div>
          </mat-tab>

          <!-- Supplier Ledger Tab -->
          <mat-tab label="Supplier Ledger">
            <div class="tab-content">
              <button mat-raised-button color="primary" (click)="loadLedgers()" style="margin-bottom: 16px;">
                <mat-icon>refresh</mat-icon> Load Ledger
              </button>

              @if (ledgers.length > 0) {
                <table mat-table [dataSource]="ledgers" class="full-width ledger-table">
                  <ng-container matColumnDef="supplier"><th mat-header-cell *matHeaderCellDef>Supplier</th>
                    <td mat-cell *matCellDef="let l"><strong>{{ l.supplierName }}</strong><br><small>{{ l.supplierPhone }}</small></td>
                  </ng-container>
                  <ng-container matColumnDef="purchases"><th mat-header-cell *matHeaderCellDef>Purchases</th><td mat-cell *matCellDef="let l">{{ l.totalPurchases }}</td></ng-container>
                  <ng-container matColumnDef="totalAmount"><th mat-header-cell *matHeaderCellDef>Total Amount</th><td mat-cell *matCellDef="let l">{{ l.totalAmount | currency:'INR' }}</td></ng-container>
                  <ng-container matColumnDef="paid"><th mat-header-cell *matHeaderCellDef>Paid</th><td mat-cell *matCellDef="let l" class="paid-cell">{{ l.totalPaid | currency:'INR' }}</td></ng-container>
                  <ng-container matColumnDef="balance"><th mat-header-cell *matHeaderCellDef>Balance Due</th>
                    <td mat-cell *matCellDef="let l" [class.balance-due]="l.totalBalance > 0">
                      {{ l.totalBalance | currency:'INR' }}
                    </td>
                  </ng-container>
                  <ng-container matColumnDef="actions"><th mat-header-cell *matHeaderCellDef></th>
                    <td mat-cell *matCellDef="let l">
                      <button mat-stroked-button color="primary" (click)="viewSupplierDetail(l.supplierId)">
                        <mat-icon>visibility</mat-icon> View
                      </button>
                    </td>
                  </ng-container>
                  <tr mat-header-row *matHeaderRowDef="['supplier','purchases','totalAmount','paid','balance','actions']"></tr>
                  <tr mat-row *matRowDef="let row; columns: ['supplier','purchases','totalAmount','paid','balance','actions'];"></tr>
                </table>
              } @else {
                <p class="no-data">Click Load Ledger to view supplier balances.</p>
              }
            </div>
          </mat-tab>

        </mat-tab-group>
      </mat-card-content>
    </mat-card>
  `,
  styles: [`
    .tab-content { padding: 24px 0; }
    .form-row { display: flex; gap: 12px; align-items: center; flex-wrap: wrap; margin-bottom: 8px; }
    .field-lg { flex: 1; min-width: 200px; }
    .field-sm { width: 140px; }
    .full-width { width: 100%; }
    .no-data { text-align: center; padding: 40px; color: #999; }

    .purchase-summary { display: flex; align-items: center; gap: 16px; padding: 16px 0; flex-wrap: wrap; }
    .summary-total { font-size: 20px; font-weight: 700; color: #1a237e; }
    .save-btn { height: 48px; }

    .purchase-panel { margin-bottom: 8px; }
    .panel-id { font-weight: 700; color: #1a237e; margin-right: 12px; }
    .panel-amount { font-weight: 600; margin-right: 12px; }
    .panel-date { color: #888; font-size: 13px; }

    .status-chip { padding: 2px 10px; border-radius: 12px; font-size: 12px; font-weight: 600; margin-right: 12px; }
    .status-chip.paid { background: #e8f5e9; color: #2e7d32; }
    .status-chip.partial { background: #fff3e0; color: #e65100; }
    .status-chip.unpaid { background: #ffebee; color: #c62828; }

    .detail-table { margin: 8px 0; }
    .sold-badge { background: #e8f5e9; color: #2e7d32; padding: 2px 8px; border-radius: 8px; font-weight: 600; }
    .low-qty { color: #e65100; font-weight: 600; }

    .payment-section { padding: 8px 0; }
    .payment-summary { display: flex; gap: 24px; margin-bottom: 12px; font-size: 15px; }
    .payment-summary .paid { color: #2e7d32; }
    .payment-summary .balance { color: #c62828; }

    .payment-entry { display: flex; gap: 16px; align-items: center; padding: 8px 0; border-bottom: 1px solid #eee; }
    .pay-amount { font-weight: 600; color: #2e7d32; }
    .pay-method { background: #e3f2fd; padding: 2px 8px; border-radius: 8px; font-size: 12px; }
    .pay-date { color: #888; font-size: 13px; }
    .pay-note { color: #666; font-style: italic; font-size: 13px; }

    .add-payment-form { display: flex; gap: 12px; align-items: center; margin-top: 12px; flex-wrap: wrap; }

    .ledger-table { margin-top: 8px; }
    .paid-cell { color: #2e7d32; font-weight: 600; }
    .balance-due { color: #c62828; font-weight: 700; font-size: 16px; }
  `]
})
export class PurchasesComponent implements OnInit {
  activeTab = 0;
  suppliers: Supplier[] = [];
  products: Product[] = [];

  // New Purchase
  selectedSupplierId: number | null = null;
  selectedProductId: number | null = null;
  newQty = 1;
  newCostPrice = 0;
  purchaseCart: PurchaseCartItem[] = [];
  purchaseNotes = '';

  // All Purchases
  purchases: Purchase[] = [];
  filterSupplierId = 0;
  paymentAmounts: { [key: number]: number } = {};
  paymentMethods: { [key: number]: string } = {};
  paymentNotes: { [key: number]: string } = {};

  // Ledger
  ledgers: SupplierLedger[] = [];

  get purchaseCartTotal(): number {
    return this.purchaseCart.reduce((s, i) => s + i.total, 0);
  }

  constructor(
    private purchaseService: PurchaseService,
    private productService: ProductService,
    private supplierService: SupplierService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.supplierService.getAll().subscribe(s => this.suppliers = s);
    this.productService.getAll().subscribe(p => this.products = p);
    this.loadPurchases();
  }

  addItemToCart(): void {
    if (!this.selectedProductId) return;
    const product = this.products.find(p => p.id === this.selectedProductId);
    if (!product) return;

    const existing = this.purchaseCart.find(i => i.product.id === product.id);
    if (existing) {
      existing.quantity += this.newQty;
      existing.costPrice = this.newCostPrice;
      existing.total = existing.quantity * existing.costPrice;
    } else {
      this.purchaseCart = [...this.purchaseCart, {
        product,
        quantity: this.newQty,
        costPrice: this.newCostPrice,
        total: this.newQty * this.newCostPrice
      }];
    }
    this.purchaseCart = [...this.purchaseCart];
    this.selectedProductId = null;
    this.newQty = 1;
    this.newCostPrice = 0;
  }

  removeCartItem(index: number): void {
    this.purchaseCart.splice(index, 1);
    this.purchaseCart = [...this.purchaseCart];
  }

  createPurchase(): void {
    if (!this.selectedSupplierId || this.purchaseCart.length === 0) return;

    this.purchaseService.create({
      supplierId: this.selectedSupplierId,
      notes: this.purchaseNotes || undefined,
      items: this.purchaseCart.map(i => ({
        productId: i.product.id,
        quantity: i.quantity,
        costPrice: i.costPrice
      }))
    }).subscribe({
      next: () => {
        this.snackBar.open('Purchase saved successfully!', 'Close', { duration: 3000 });
        this.purchaseCart = [];
        this.purchaseNotes = '';
        this.selectedSupplierId = null;
        this.loadPurchases();
        this.productService.getAll().subscribe(p => this.products = p);
      },
      error: (err) => {
        this.snackBar.open(err.error?.error || 'Failed to save purchase', 'Close', { duration: 3000 });
      }
    });
  }

  loadPurchases(): void {
    if (this.filterSupplierId > 0) {
      this.purchaseService.getBySupplier(this.filterSupplierId).subscribe(p => this.purchases = p);
    } else {
      this.purchaseService.getAll().subscribe(p => this.purchases = p);
    }
  }

  makePayment(purchaseId: number): void {
    const amount = this.paymentAmounts[purchaseId];
    if (!amount || amount <= 0) return;

    this.purchaseService.addPayment(purchaseId, {
      amount,
      paymentMethod: this.paymentMethods[purchaseId] || 'Cash',
      notes: this.paymentNotes[purchaseId] || undefined
    }).subscribe({
      next: () => {
        this.snackBar.open('Payment recorded!', 'Close', { duration: 3000 });
        this.paymentAmounts[purchaseId] = 0;
        this.paymentNotes[purchaseId] = '';
        this.loadPurchases();
      },
      error: (err) => {
        this.snackBar.open(err.error?.error || 'Payment failed', 'Close', { duration: 3000 });
      }
    });
  }

  loadLedgers(): void {
    this.purchaseService.getAllLedgers().subscribe(l => this.ledgers = l);
  }

  viewSupplierDetail(supplierId: number): void {
    this.filterSupplierId = supplierId;
    this.activeTab = 1;
    this.loadPurchases();
  }
}
