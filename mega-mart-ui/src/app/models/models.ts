// Auth
export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  password: string;
  role: string;
}

export interface AuthResponse {
  token: string;
  username: string;
  role: string;
}

// Product
export interface Product {
  id: number;
  name: string;
  barcode: string;
  price: number;
  stock: number;
  categoryId: number;
  categoryName: string;
}

export interface CreateProduct {
  name: string;
  barcode: string;
  price: number;
  stock: number;
  categoryId: number;
}

// Category
export interface Category {
  id: number;
  name: string;
}

// Customer
export interface Customer {
  id: number;
  name: string;
  phone: string;
}

// Sale
export interface Sale {
  id: number;
  totalAmount: number;
  discount: number;
  gstAmount: number;
  netAmount: number;
  customerId?: number;
  customerName?: string;
  createdAt: string;
  items: SaleItem[];
}

export interface SaleItem {
  productId: number;
  productName: string;
  quantity: number;
  price: number;
  total: number;
}

export interface CreateSale {
  customerId?: number;
  discount: number;
  gstPercent: number;
  items: { productId: number; quantity: number; sellPrice?: number }[];
}

export interface SalesReport {
  date: string;
  totalTransactions: number;
  totalSales: number;
  totalDiscount: number;
  totalGst: number;
  netSales: number;
}

// Inventory
export interface InventoryReport {
  productId: number;
  productName: string;
  barcode: string;
  categoryName: string;
  stock: number;
  price: number;
  stockValue: number;
  isLowStock: boolean;
}

// Supplier
export interface Supplier {
  id: number;
  name: string;
  phone: string;
  address: string;
}

// Dashboard
export interface DashboardData {
  salesActivity: SalesActivity;
  inventorySummary: InventorySummary;
  topSellingProducts: TopSellingProduct[];
  recentSales: RecentSale[];
  categoryWiseSales: CategorySales[];
  salesTrend: DailySalesTrend[];
}

export interface SalesActivity {
  todaySales: number;
  todayTransactions: number;
  todayDiscount: number;
  todayNetSales: number;
  monthlySales: number;
  monthlyTransactions: number;
}

export interface InventorySummary {
  totalProducts: number;
  totalCategories: number;
  lowStockItems: number;
  outOfStockItems: number;
  totalStockValue: number;
  totalCustomers: number;
  totalSuppliers: number;
}

export interface TopSellingProduct {
  productId: number;
  productName: string;
  categoryName: string;
  totalQuantitySold: number;
  totalRevenue: number;
}

export interface RecentSale {
  id: number;
  customerName: string;
  netAmount: number;
  itemCount: number;
  createdAt: string;
}

export interface CategorySales {
  categoryName: string;
  productCount: number;
  totalSales: number;
}

export interface DailySalesTrend {
  date: string;
  totalSales: number;
  transactions: number;
}

// Purchase
export interface Purchase {
  id: number;
  supplierId: number;
  supplierName: string;
  supplierPhone: string;
  totalAmount: number;
  paidAmount: number;
  balanceAmount: number;
  status: string;
  notes?: string;
  createdAt: string;
  items: PurchaseItem[];
  payments: PurchasePayment[];
}

export interface PurchaseItem {
  id: number;
  productId: number;
  productName: string;
  barcode: string;
  quantity: number;
  costPrice: number;
  total: number;
  quantitySold: number;
  quantityRemaining: number;
}

export interface PurchasePayment {
  id: number;
  amount: number;
  paymentMethod: string;
  notes?: string;
  paidAt: string;
}

export interface CreatePurchase {
  supplierId: number;
  notes?: string;
  items: { productId: number; quantity: number; costPrice: number }[];
}

export interface AddPayment {
  amount: number;
  paymentMethod: string;
  notes?: string;
}

export interface SupplierLedger {
  supplierId: number;
  supplierName: string;
  supplierPhone: string;
  totalPurchases: number;
  totalAmount: number;
  totalPaid: number;
  totalBalance: number;
  purchases: Purchase[];
}

// Cart (frontend only)
export interface CartItem {
  product: Product;
  quantity: number;
  mrpWithGst: number;
  finalPrice: number;
  discountPercent: number;
  discountAmount: number;
  total: number;
}
