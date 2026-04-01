import { Component, OnInit, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormControl } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatSelectModule } from '@angular/material/select';
import { MatDividerModule } from '@angular/material/divider';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatAutocompleteModule, MatAutocompleteTrigger } from '@angular/material/autocomplete';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ProductService } from '../services/product.service';
import { SaleService } from '../services/sale.service';
import { CustomerService } from '../services/customer.service';
import { Product, CartItem, Customer, Sale, CreateSale } from '../models/models';
import { debounceTime, switchMap, of } from 'rxjs';

@Component({
  selector: 'app-pos',
  standalone: true,
  imports: [
    CommonModule, FormsModule, ReactiveFormsModule,
    MatCardModule, MatFormFieldModule, MatInputModule, MatButtonModule,
    MatIconModule, MatTableModule, MatSelectModule, MatDividerModule,
    MatSnackBarModule, MatAutocompleteModule, MatTooltipModule
  ],
  template: `
    <div class="pos-container">
      <!-- Left Panel: Cart -->
      <div class="cart-panel">
        <mat-card>
          <mat-card-header>
            <mat-card-title>
              <mat-icon>point_of_sale</mat-icon> POS - Billing
            </mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <!-- Barcode Scanner Input -->
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Scan Barcode or Search Product</mat-label>
              <input matInput #barcodeInput #autoTrigger="matAutocompleteTrigger" [formControl]="searchControl"
                     (keydown.enter)="$event.preventDefault(); onBarcodeEnter(autoTrigger)"
                     [matAutocomplete]="auto"
                     placeholder="Scan barcode or type product name...">
              <mat-icon matSuffix>qr_code_scanner</mat-icon>
              <mat-autocomplete #auto="matAutocomplete" (optionSelected)="onProductSelected($event.option.value)">
                @for (product of filteredProducts; track product.id) {
                  <mat-option [value]="product">
                    {{ product.name }} - {{ product.barcode }} (Stock: {{ product.stock }})
                  </mat-option>
                }
              </mat-autocomplete>
            </mat-form-field>

            <!-- Cart Table -->
            <table mat-table [dataSource]="cart" class="full-width cart-table">
              <ng-container matColumnDef="name">
                <th mat-header-cell *matHeaderCellDef>Product</th>
                <td mat-cell *matCellDef="let item">{{ item.product.name }}</td>
              </ng-container>
              <ng-container matColumnDef="mrp">
                <th mat-header-cell *matHeaderCellDef>MRP (incl. GST)</th>
                <td mat-cell *matCellDef="let item" class="mrp-cell">{{ item.mrpWithGst | number:'1.2-2' }}</td>
              </ng-container>
              <ng-container matColumnDef="finalPrice">
                <th mat-header-cell *matHeaderCellDef>Final Price</th>
                <td mat-cell *matCellDef="let item; let i = index">
                  <input type="number" [value]="item.finalPrice | number:'1.2-2'" (change)="setFinalPrice(i, $event)"
                         min="0" class="price-input" step="0.50">
                </td>
              </ng-container>
              <ng-container matColumnDef="discPct">
                <th mat-header-cell *matHeaderCellDef>Disc %</th>
                <td mat-cell *matCellDef="let item; let i = index">
                  <input type="number" [value]="item.discountPercent | number:'1.1-1'" (change)="setDiscountPercent(i, $event)"
                         min="0" max="100" class="disc-input" step="0.5">
                </td>
              </ng-container>
              <ng-container matColumnDef="quantity">
                <th mat-header-cell *matHeaderCellDef>Qty</th>
                <td mat-cell *matCellDef="let item; let i = index">
                  <div class="qty-controls">
                    <button mat-icon-button (click)="updateQuantity(i, -1)" [disabled]="item.quantity <= 1">
                      <mat-icon>remove</mat-icon>
                    </button>
                    <input type="number" [value]="item.quantity" (change)="setQuantity(i, $event)" min="1" class="qty-input">
                    <button mat-icon-button (click)="updateQuantity(i, 1)" [disabled]="item.quantity >= item.product.stock">
                      <mat-icon>add</mat-icon>
                    </button>
                  </div>
                </td>
              </ng-container>
              <ng-container matColumnDef="discAmt">
                <th mat-header-cell *matHeaderCellDef>Discount</th>
                <td mat-cell *matCellDef="let item" class="discount-cell">
                  @if (item.discountAmount > 0) {
                    <span class="item-discount">-{{ item.discountAmount * item.quantity | currency:'INR' }}</span>
                  } @else {
                    <span>--</span>
                  }
                </td>
              </ng-container>
              <ng-container matColumnDef="total">
                <th mat-header-cell *matHeaderCellDef>Total</th>
                <td mat-cell *matCellDef="let item" class="total-cell">{{ item.total | currency:'INR' }}</td>
              </ng-container>
              <ng-container matColumnDef="actions">
                <th mat-header-cell *matHeaderCellDef></th>
                <td mat-cell *matCellDef="let item; let i = index">
                  <button mat-icon-button color="warn" (click)="removeItem(i)">
                    <mat-icon>delete</mat-icon>
                  </button>
                </td>
              </ng-container>
              <tr mat-header-row *matHeaderRowDef="cartColumns"></tr>
              <tr mat-row *matRowDef="let row; columns: cartColumns;"></tr>
            </table>
            @if (cart.length === 0) {
              <p class="empty-cart">No items in cart. Scan a barcode to start.</p>
            }
          </mat-card-content>
        </mat-card>
      </div>

      <!-- Right Panel: Summary -->
      <div class="summary-panel">
        <mat-card>
          <mat-card-header>
            <mat-card-title>Order Summary</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <!-- Customer Selection -->
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Customer (Optional)</mat-label>
              <mat-select [(value)]="selectedCustomerId">
                <mat-option [value]="null">Walk-in Customer</mat-option>
                @for (customer of customers; track customer.id) {
                  <mat-option [value]="customer.id">{{ customer.name }} - {{ customer.phone }}</mat-option>
                }
              </mat-select>
            </mat-form-field>

            <mat-divider></mat-divider>

            <div class="summary-details">
              <div class="summary-row">
                <span>MRP Total (incl. GST):</span>
                <span>{{ mrpTotal | currency:'INR' }}</span>
              </div>
              @if (totalItemDiscount > 0) {
                <div class="summary-row discount-row">
                  <span>Item Discount:</span>
                  <span class="discount-text">-{{ totalItemDiscount | currency:'INR' }}</span>
                </div>
              }
              <div class="summary-row">
                <span>Extra Discount:</span>
                <mat-form-field appearance="outline" class="discount-field">
                  <input matInput type="number" [(ngModel)]="extraDiscount" (ngModelChange)="calculateTotals()" min="0">
                  <span matSuffix>INR</span>
                </mat-form-field>
              </div>
              <mat-divider></mat-divider>
              <div class="summary-row total-row">
                <span>Net Total:</span>
                <span>{{ netTotal | currency:'INR' }}</span>
              </div>
              <div class="summary-row gst-info">
                <span>GST ({{ gstPercent }}%) included:</span>
                <span>{{ gstAmount | currency:'INR' }}</span>
              </div>
              @if (totalItemDiscount + extraDiscount > 0) {
                <div class="summary-row savings-row">
                  <span>You Save:</span>
                  <span class="savings-text">{{ totalItemDiscount + extraDiscount | currency:'INR' }}</span>
                </div>
              }
            </div>

            <mat-form-field appearance="outline" class="full-width" style="margin-top: 12px;">
              <mat-label>GST %</mat-label>
              <input matInput type="number" [(ngModel)]="gstPercent" (ngModelChange)="onGstChange()" min="0" max="100">
            </mat-form-field>

            <button mat-raised-button color="primary" class="full-width checkout-btn"
                    [disabled]="cart.length === 0" (click)="checkout()">
              <mat-icon>shopping_cart_checkout</mat-icon> Complete Sale
            </button>
            <button mat-stroked-button class="full-width" style="margin-top: 8px;" (click)="clearCart()">
              <mat-icon>clear</mat-icon> Clear Cart
            </button>
          </mat-card-content>
        </mat-card>

        <!-- Last Receipt -->
        @if (lastSale) {
          <mat-card class="receipt-card" id="receipt">
            <mat-card-header>
              <mat-card-title>Receipt #{{ lastSale.id }}</mat-card-title>
              <mat-card-subtitle>{{ lastSale.createdAt | date:'medium' }}</mat-card-subtitle>
            </mat-card-header>
            <mat-card-content>
              <div class="receipt-header">
                <h3>MEGA MART</h3>
                <p>Your One-Stop Supermarket</p>
              </div>
              <table class="receipt-table">
                <tr><th>Item</th><th>Qty</th><th>Price</th><th>Total</th></tr>
                @for (item of lastSale.items; track item.productId) {
                  <tr>
                    <td>{{ item.productName }}</td>
                    <td>{{ item.quantity }}</td>
                    <td>{{ item.price | currency:'INR' }}</td>
                    <td>{{ item.total | currency:'INR' }}</td>
                  </tr>
                }
              </table>
              <mat-divider></mat-divider>
              <div class="receipt-totals">
                <p>Subtotal: {{ lastSale.totalAmount | currency:'INR' }}</p>
                <p>Discount: {{ lastSale.discount | currency:'INR' }}</p>
                <p>GST: {{ lastSale.gstAmount | currency:'INR' }}</p>
                <p class="receipt-net"><strong>Net Total: {{ lastSale.netAmount | currency:'INR' }}</strong></p>
              </div>
              <button mat-stroked-button class="full-width" (click)="printReceipt()">
                <mat-icon>print</mat-icon> Print Receipt
              </button>
            </mat-card-content>
          </mat-card>
        }
      </div>
    </div>
  `,
  styles: [`
    .pos-container { display: flex; gap: 24px; height: calc(100vh - 120px); }
    .cart-panel { flex: 2; overflow-y: auto; }
    .summary-panel { flex: 1; overflow-y: auto; }
    .full-width { width: 100%; }
    .qty-controls { display: flex; align-items: center; gap: 4px; }
    .qty-input { width: 50px; text-align: center; border: 1px solid #ccc; border-radius: 4px; padding: 4px; }
    .price-input { width: 80px; text-align: center; border: 2px solid #1a237e; border-radius: 4px; padding: 6px; font-weight: 700; color: #1a237e; background: #e8eaf6; }
    .disc-input { width: 60px; text-align: center; border: 2px solid #f57c00; border-radius: 4px; padding: 6px; font-weight: 700; color: #e65100; background: #fff3e0; }
    .mrp-cell { color: #888; text-decoration: line-through; }
    .discount-cell { color: #f44336; font-weight: 500; }
    .item-discount { background: #fff3f0; padding: 2px 8px; border-radius: 4px; font-size: 13px; }
    .total-cell { font-weight: 600; color: #1a237e; }
    .discount-row .discount-text { color: #f44336; font-weight: 600; }
    .gst-info { font-size: 13px; color: #666; }
    .savings-row { color: #2e7d32; font-weight: 600; font-size: 15px; margin-top: 8px; }
    .savings-text { background: #e8f5e9; padding: 4px 12px; border-radius: 4px; }
    .cart-table th { font-size: 13px; }
    .empty-cart { text-align: center; padding: 40px; color: #999; }
    .summary-details { padding: 16px 0; }
    .summary-row { display: flex; justify-content: space-between; align-items: center; margin: 8px 0; font-size: 16px; }
    .total-row { font-size: 20px; font-weight: bold; color: #1a237e; margin-top: 16px; }
    .discount-field { width: 120px; }
    .checkout-btn { height: 48px; font-size: 16px; margin-top: 16px; }
    .receipt-card { margin-top: 16px; }
    .receipt-header { text-align: center; padding: 8px; }
    .receipt-header h3 { margin: 0; }
    .receipt-header p { margin: 4px 0; color: #666; }
    .receipt-table { width: 100%; border-collapse: collapse; margin: 8px 0; }
    .receipt-table th, .receipt-table td { padding: 4px 8px; text-align: left; border-bottom: 1px dashed #ddd; font-size: 13px; }
    .receipt-totals { padding: 8px 0; }
    .receipt-totals p { margin: 4px 0; }
    .receipt-net { font-size: 18px; }
  `]
})
export class PosComponent implements OnInit {
  @ViewChild('barcodeInput') barcodeInput!: ElementRef;

  searchControl = new FormControl('');
  cart: CartItem[] = [];
  cartColumns = ['name', 'mrp', 'finalPrice', 'discPct', 'quantity', 'discAmt', 'total', 'actions'];
  customers: Customer[] = [];
  selectedCustomerId: number | null = null;
  filteredProducts: Product[] = [];

  extraDiscount = 0;
  gstPercent = 18;
  mrpTotal = 0;
  totalItemDiscount = 0;
  subtotal = 0;
  gstAmount = 0;
  netTotal = 0;
  lastSale: Sale | null = null;

  constructor(
    private productService: ProductService,
    private saleService: SaleService,
    private customerService: CustomerService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.customerService.getAll().subscribe(c => this.customers = c);

    this.searchControl.valueChanges.pipe(
      debounceTime(300),
      switchMap(term => {
        if (!term || typeof term !== 'string' || term.length < 2) return of([]);
        return this.productService.search(term);
      })
    ).subscribe(products => this.filteredProducts = products);
  }

  onBarcodeEnter(trigger?: MatAutocompleteTrigger): void {
    if (trigger) trigger.closePanel();
    const value = this.searchControl.value;
    if (!value || typeof value !== 'string' || !value.trim()) return;

    const term = value.trim();
    this.productService.getByBarcode(term).subscribe({
      next: product => this.addToCart(product),
      error: () => {
        // Not a barcode, try search and add first result
        this.productService.search(term).subscribe({
          next: products => {
            if (products.length === 1) {
              this.addToCart(products[0]);
            } else if (products.length > 1) {
              this.filteredProducts = products;
            } else {
              this.snackBar.open('Product not found', 'Close', { duration: 2000, panelClass: 'error-snackbar' });
            }
          }
        });
      }
    });
  }

  onProductSelected(product: Product): void {
    this.addToCart(product);
  }

  getMrpWithGst(basePrice: number): number {
    return Math.round((basePrice * (1 + this.gstPercent / 100)) * 100) / 100;
  }

  addToCart(product: Product): void {
    const existing = this.cart.find(item => item.product.id === product.id);
    if (existing) {
      if (existing.quantity < product.stock) {
        existing.quantity++;
        existing.total = existing.quantity * existing.finalPrice;
      } else {
        this.snackBar.open('Insufficient stock', 'Close', { duration: 2000, panelClass: 'error-snackbar' });
        return;
      }
    } else {
      const mrpWithGst = this.getMrpWithGst(product.price);
      this.cart = [...this.cart, {
        product,
        quantity: 1,
        mrpWithGst,
        finalPrice: mrpWithGst,
        discountPercent: 0,
        discountAmount: 0,
        total: mrpWithGst
      }];
    }
    this.cart = [...this.cart]; // trigger table refresh
    this.calculateTotals();
    this.searchControl.setValue('');
    this.barcodeInput?.nativeElement?.focus();
  }

  updateQuantity(index: number, delta: number): void {
    const item = this.cart[index];
    item.quantity += delta;
    item.total = item.quantity * item.finalPrice;
    this.cart = [...this.cart];
    this.calculateTotals();
  }

  setQuantity(index: number, event: Event): void {
    const input = event.target as HTMLInputElement;
    const qty = parseInt(input.value, 10);
    if (qty > 0 && qty <= this.cart[index].product.stock) {
      this.cart[index].quantity = qty;
      this.cart[index].total = qty * this.cart[index].finalPrice;
      this.cart = [...this.cart];
      this.calculateTotals();
    }
  }

  setFinalPrice(index: number, event: Event): void {
    const input = event.target as HTMLInputElement;
    const price = parseFloat(input.value);
    if (price >= 0) {
      const item = this.cart[index];
      item.finalPrice = Math.round(price * 100) / 100;
      item.discountAmount = Math.max(item.mrpWithGst - item.finalPrice, 0);
      item.discountPercent = item.mrpWithGst > 0
        ? Math.round((item.discountAmount / item.mrpWithGst) * 1000) / 10
        : 0;
      item.total = item.quantity * item.finalPrice;
      this.cart = [...this.cart];
      this.calculateTotals();
    }
  }

  setDiscountPercent(index: number, event: Event): void {
    const input = event.target as HTMLInputElement;
    const pct = parseFloat(input.value);
    if (pct >= 0 && pct <= 100) {
      const item = this.cart[index];
      item.discountPercent = pct;
      item.discountAmount = Math.round(item.mrpWithGst * pct / 100 * 100) / 100;
      item.finalPrice = Math.round((item.mrpWithGst - item.discountAmount) * 100) / 100;
      item.total = item.quantity * item.finalPrice;
      this.cart = [...this.cart];
      this.calculateTotals();
    }
  }

  onGstChange(): void {
    // Recalculate MRP with GST for all items
    for (const item of this.cart) {
      const oldMrp = item.mrpWithGst;
      item.mrpWithGst = this.getMrpWithGst(item.product.price);
      // Keep same discount percent, recalculate final price
      item.discountAmount = Math.round(item.mrpWithGst * item.discountPercent / 100 * 100) / 100;
      item.finalPrice = Math.round((item.mrpWithGst - item.discountAmount) * 100) / 100;
      item.total = item.quantity * item.finalPrice;
    }
    this.cart = [...this.cart];
    this.calculateTotals();
  }

  removeItem(index: number): void {
    this.cart.splice(index, 1);
    this.cart = [...this.cart];
    this.calculateTotals();
  }

  calculateTotals(): void {
    this.mrpTotal = this.cart.reduce((sum, item) => sum + (item.mrpWithGst * item.quantity), 0);
    this.totalItemDiscount = this.cart.reduce((sum, item) => sum + (item.discountAmount * item.quantity), 0);
    this.subtotal = this.cart.reduce((sum, item) => sum + item.total, 0);
    this.netTotal = this.subtotal - this.extraDiscount;
    // GST included in MRP: back-calculate GST portion from final prices
    this.gstAmount = Math.round(this.netTotal * this.gstPercent / (100 + this.gstPercent) * 100) / 100;
  }

  clearCart(): void {
    this.cart = [];
    this.extraDiscount = 0;
    this.selectedCustomerId = null;
    this.calculateTotals();
  }

  checkout(): void {
    const sale: CreateSale = {
      customerId: this.selectedCustomerId ?? undefined,
      discount: this.extraDiscount + this.totalItemDiscount,
      gstPercent: this.gstPercent,
      items: this.cart.map(item => ({
        productId: item.product.id,
        quantity: item.quantity,
        sellPrice: item.finalPrice
      }))
    };

    this.saleService.create(sale).subscribe({
      next: (result) => {
        this.lastSale = result;
        this.snackBar.open('Sale completed successfully!', 'Close', { duration: 3000, panelClass: 'success-snackbar' });
        this.clearCart();
      },
      error: (err) => {
        this.snackBar.open(err.error?.error || 'Sale failed', 'Close', { duration: 3000, panelClass: 'error-snackbar' });
      }
    });
  }

  printReceipt(): void {
    const receiptEl = document.getElementById('receipt');
    if (!receiptEl) return;
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;
    printWindow.document.write(`
      <html><head><title>Receipt</title>
      <style>body{font-family:monospace;padding:20px;max-width:300px;margin:0 auto}
      h3{text-align:center;margin:0}p{margin:4px 0}
      table{width:100%;border-collapse:collapse}th,td{padding:4px;text-align:left;border-bottom:1px dashed #ccc;font-size:12px}
      .total{font-size:16px;font-weight:bold;margin-top:8px}
      hr{border:none;border-top:1px dashed #000}
      </style></head><body>
      ${receiptEl.querySelector('mat-card-content')?.innerHTML || ''}
      <script>window.print();window.close();</script>
      </body></html>
    `);
    printWindow.document.close();
  }
}
