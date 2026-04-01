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
import { CategoryService } from '../services/category.service';
import { Category } from '../models/models';

@Component({
  selector: 'app-categories',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatCardModule, MatTableModule, MatButtonModule, MatIconModule, MatFormFieldModule, MatInputModule, MatSnackBarModule],
  template: `
    <div class="page-grid">
      <mat-card>
        <mat-card-header>
          <mat-card-title>{{ editingId ? 'Edit' : 'Add' }} Category</mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <form [formGroup]="form" (ngSubmit)="save()">
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Category Name</mat-label>
              <input matInput formControlName="name">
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
        <mat-card-header><mat-card-title><mat-icon>category</mat-icon> Categories</mat-card-title></mat-card-header>
        <mat-card-content>
          <table mat-table [dataSource]="categories" class="full-width">
            <ng-container matColumnDef="id"><th mat-header-cell *matHeaderCellDef>#</th><td mat-cell *matCellDef="let c">{{ c.id }}</td></ng-container>
            <ng-container matColumnDef="name"><th mat-header-cell *matHeaderCellDef>Name</th><td mat-cell *matCellDef="let c">{{ c.name }}</td></ng-container>
            <ng-container matColumnDef="actions"><th mat-header-cell *matHeaderCellDef>Actions</th>
              <td mat-cell *matCellDef="let c">
                <button mat-icon-button color="primary" (click)="edit(c)"><mat-icon>edit</mat-icon></button>
                <button mat-icon-button color="warn" (click)="delete(c.id)"><mat-icon>delete</mat-icon></button>
              </td>
            </ng-container>
            <tr mat-header-row *matHeaderRowDef="['id','name','actions']"></tr>
            <tr mat-row *matRowDef="let row; columns: ['id','name','actions'];"></tr>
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
export class CategoriesComponent implements OnInit {
  categories: Category[] = [];
  form: FormGroup;
  editingId: number | null = null;

  constructor(private categoryService: CategoryService, private fb: FormBuilder, private snackBar: MatSnackBar) {
    this.form = this.fb.group({ name: ['', Validators.required] });
  }

  ngOnInit(): void { this.load(); }

  load(): void { this.categoryService.getAll().subscribe(c => this.categories = c); }

  save(): void {
    const obs = this.editingId
      ? this.categoryService.update(this.editingId, this.form.value)
      : this.categoryService.create(this.form.value);

    obs.subscribe({
      next: () => {
        this.snackBar.open(`Category ${this.editingId ? 'updated' : 'created'}`, 'Close', { duration: 2000 });
        this.form.reset();
        this.editingId = null;
        this.load();
      },
      error: (err) => this.snackBar.open(err.error?.error || 'Save failed', 'Close', { duration: 3000 })
    });
  }

  edit(cat: Category): void {
    this.editingId = cat.id;
    this.form.patchValue({ name: cat.name });
  }

  cancelEdit(): void {
    this.editingId = null;
    this.form.reset();
  }

  delete(id: number): void {
    if (confirm('Delete this category?')) {
      this.categoryService.delete(id).subscribe({
        next: () => { this.snackBar.open('Deleted', 'Close', { duration: 2000 }); this.load(); },
        error: (err) => this.snackBar.open(err.error?.error || 'Delete failed', 'Close', { duration: 3000 })
      });
    }
  }
}
