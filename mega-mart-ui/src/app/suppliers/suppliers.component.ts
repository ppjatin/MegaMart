import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { SupplierService } from '../services/supplier.service';
import { Supplier } from '../models/models';

@Component({
  selector: 'app-suppliers',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatCardModule, MatTableModule, MatButtonModule, MatIconModule, MatFormFieldModule, MatInputModule, MatSnackBarModule],
  template: `
    <div class="page-grid">
      <mat-card>
        <mat-card-header>
          <mat-card-title>{{ editingId ? 'Edit' : 'Add' }} Supplier</mat-card-title>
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
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Address</mat-label>
              <textarea matInput formControlName="address" rows="3"></textarea>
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
        <mat-card-header><mat-card-title><mat-icon>local_shipping</mat-icon> Suppliers</mat-card-title></mat-card-header>
        <mat-card-content>
          <table mat-table [dataSource]="suppliers" class="full-width">
            <ng-container matColumnDef="id"><th mat-header-cell *matHeaderCellDef>#</th><td mat-cell *matCellDef="let s">{{ s.id }}</td></ng-container>
            <ng-container matColumnDef="name"><th mat-header-cell *matHeaderCellDef>Name</th><td mat-cell *matCellDef="let s">{{ s.name }}</td></ng-container>
            <ng-container matColumnDef="phone"><th mat-header-cell *matHeaderCellDef>Phone</th><td mat-cell *matCellDef="let s">{{ s.phone }}</td></ng-container>
            <ng-container matColumnDef="address"><th mat-header-cell *matHeaderCellDef>Address</th><td mat-cell *matCellDef="let s">{{ s.address }}</td></ng-container>
            <ng-container matColumnDef="actions"><th mat-header-cell *matHeaderCellDef>Actions</th>
              <td mat-cell *matCellDef="let s">
                <button mat-icon-button color="primary" (click)="edit(s)"><mat-icon>edit</mat-icon></button>
                <button mat-icon-button color="warn" (click)="delete(s.id)"><mat-icon>delete</mat-icon></button>
              </td>
            </ng-container>
            <tr mat-header-row *matHeaderRowDef="['id','name','phone','address','actions']"></tr>
            <tr mat-row *matRowDef="let row; columns: ['id','name','phone','address','actions'];"></tr>
          </table>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .page-grid { display: grid; grid-template-columns: 1fr 2fr; gap: 24px; }
    .full-width { width: 100%; }
    .btn-row { display: flex; gap: 8px; }
  `]
})
export class SuppliersComponent implements OnInit {
  suppliers: Supplier[] = [];
  form: FormGroup;
  editingId: number | null = null;

  constructor(private supplierService: SupplierService, private fb: FormBuilder, private snackBar: MatSnackBar) {
    this.form = this.fb.group({
      name: ['', Validators.required],
      phone: [''],
      address: ['']
    });
  }

  ngOnInit(): void { this.load(); }
  load(): void { this.supplierService.getAll().subscribe(s => this.suppliers = s); }

  save(): void {
    const obs = this.editingId
      ? this.supplierService.update(this.editingId, this.form.value)
      : this.supplierService.create(this.form.value);

    obs.subscribe({
      next: () => {
        this.snackBar.open(`Supplier ${this.editingId ? 'updated' : 'created'}`, 'Close', { duration: 2000 });
        this.form.reset();
        this.editingId = null;
        this.load();
      },
      error: (err) => this.snackBar.open(err.error?.error || 'Save failed', 'Close', { duration: 3000 })
    });
  }

  edit(supplier: Supplier): void {
    this.editingId = supplier.id;
    this.form.patchValue(supplier);
  }

  cancelEdit(): void { this.editingId = null; this.form.reset(); }

  delete(id: number): void {
    if (confirm('Delete this supplier?')) {
      this.supplierService.delete(id).subscribe({
        next: () => { this.snackBar.open('Deleted', 'Close', { duration: 2000 }); this.load(); },
        error: (err) => this.snackBar.open(err.error?.error || 'Delete failed', 'Close', { duration: 3000 })
      });
    }
  }
}
