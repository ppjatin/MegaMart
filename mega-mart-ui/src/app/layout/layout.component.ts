import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { AuthService } from '../services/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [CommonModule, RouterModule, MatToolbarModule, MatSidenavModule, MatListModule, MatIconModule, MatButtonModule],
  template: `
    <mat-sidenav-container class="sidenav-container">
      <mat-sidenav #sidenav mode="side" opened class="sidenav">
        <div class="logo">
          <mat-icon class="logo-icon">store</mat-icon>
          <h2>Mega Mart</h2>
        </div>
        <mat-nav-list>
          <a mat-list-item routerLink="/dashboard" routerLinkActive="active">
            <mat-icon matListItemIcon>dashboard</mat-icon>
            <span matListItemTitle>Dashboard</span>
          </a>
          <a mat-list-item routerLink="/pos" routerLinkActive="active">
            <mat-icon matListItemIcon>point_of_sale</mat-icon>
            <span matListItemTitle>POS / Billing</span>
          </a>
          @if (authService.isAdmin()) {
            <a mat-list-item routerLink="/products" routerLinkActive="active">
              <mat-icon matListItemIcon>inventory_2</mat-icon>
              <span matListItemTitle>Products</span>
            </a>
            <a mat-list-item routerLink="/categories" routerLinkActive="active">
              <mat-icon matListItemIcon>category</mat-icon>
              <span matListItemTitle>Categories</span>
            </a>
          }
          <a mat-list-item routerLink="/customers" routerLinkActive="active">
            <mat-icon matListItemIcon>people</mat-icon>
            <span matListItemTitle>Customers</span>
          </a>
          <a mat-list-item routerLink="/inventory" routerLinkActive="active">
            <mat-icon matListItemIcon>warehouse</mat-icon>
            <span matListItemTitle>Inventory</span>
          </a>
          @if (authService.isAdmin()) {
            <a mat-list-item routerLink="/suppliers" routerLinkActive="active">
              <mat-icon matListItemIcon>local_shipping</mat-icon>
              <span matListItemTitle>Suppliers</span>
            </a>
            <a mat-list-item routerLink="/purchases" routerLinkActive="active">
              <mat-icon matListItemIcon>shopping_bag</mat-icon>
              <span matListItemTitle>Purchases</span>
            </a>
          }
          <a mat-list-item routerLink="/reports" routerLinkActive="active">
            <mat-icon matListItemIcon>bar_chart</mat-icon>
            <span matListItemTitle>Reports</span>
          </a>
        </mat-nav-list>
      </mat-sidenav>
      <mat-sidenav-content>
        <mat-toolbar color="primary">
          <button mat-icon-button (click)="sidenav.toggle()">
            <mat-icon>menu</mat-icon>
          </button>
          <span>Mega Mart POS</span>
          <span class="spacer"></span>
          <span class="user-info">{{ (authService.currentUser$ | async)?.username }} ({{ (authService.currentUser$ | async)?.role }})</span>
          <button mat-icon-button (click)="logout()" matTooltip="Logout">
            <mat-icon>logout</mat-icon>
          </button>
        </mat-toolbar>
        <div class="content">
          <router-outlet></router-outlet>
        </div>
      </mat-sidenav-content>
    </mat-sidenav-container>
  `,
  styles: [`
    .sidenav-container { height: 100%; }
    .sidenav {
      width: 240px;
      background: #1a237e;
      color: white;
    }
    .logo {
      display: flex;
      align-items: center;
      padding: 16px;
      gap: 8px;
      border-bottom: 1px solid rgba(255,255,255,0.1);
    }
    .logo-icon { font-size: 32px; width: 32px; height: 32px; }
    .logo h2 { margin: 0; font-size: 20px; }
    ::ng-deep .sidenav .mat-mdc-list-item { color: white !important; }
    ::ng-deep .sidenav .mat-mdc-list-item .mdc-list-item__primary-text { color: white !important; }
    ::ng-deep .sidenav .mat-mdc-list-item .mat-icon { color: white !important; }
    ::ng-deep .sidenav .mat-mdc-list-item.active { background: rgba(255,255,255,0.1); }
    .content { padding: 24px; }
    .spacer { flex: 1 1 auto; }
    .user-info { margin-right: 16px; font-size: 14px; }
  `]
})
export class LayoutComponent {
  constructor(public authService: AuthService, private router: Router) {}

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
