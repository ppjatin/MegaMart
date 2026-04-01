import { Routes } from '@angular/router';
import { authGuard, adminGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: 'login', loadComponent: () => import('./auth/login.component').then(m => m.LoginComponent) },
  {
    path: '',
    loadComponent: () => import('./layout/layout.component').then(m => m.LayoutComponent),
    canActivate: [authGuard],
    children: [
      { path: 'dashboard', loadComponent: () => import('./dashboard/dashboard.component').then(m => m.DashboardComponent) },
      { path: 'pos', loadComponent: () => import('./pos/pos.component').then(m => m.PosComponent) },
      { path: 'products', loadComponent: () => import('./products/products.component').then(m => m.ProductsComponent), canActivate: [adminGuard] },
      { path: 'categories', loadComponent: () => import('./categories/categories.component').then(m => m.CategoriesComponent), canActivate: [adminGuard] },
      { path: 'customers', loadComponent: () => import('./customers/customers.component').then(m => m.CustomersComponent) },
      { path: 'inventory', loadComponent: () => import('./inventory/inventory.component').then(m => m.InventoryComponent) },
      { path: 'suppliers', loadComponent: () => import('./suppliers/suppliers.component').then(m => m.SuppliersComponent), canActivate: [adminGuard] },
      { path: 'purchases', loadComponent: () => import('./purchases/purchases.component').then(m => m.PurchasesComponent), canActivate: [adminGuard] },
      { path: 'reports', loadComponent: () => import('./reports/reports.component').then(m => m.ReportsComponent) },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
    ]
  },
  { path: '**', redirectTo: 'login' }
];
