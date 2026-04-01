import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Purchase, CreatePurchase, AddPayment, PurchasePayment, SupplierLedger } from '../models/models';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class PurchaseService {
  private apiUrl = `${environment.apiUrl}/purchases`;

  constructor(private http: HttpClient) {}

  create(purchase: CreatePurchase): Observable<Purchase> {
    return this.http.post<Purchase>(this.apiUrl, purchase);
  }

  getAll(): Observable<Purchase[]> {
    return this.http.get<Purchase[]>(this.apiUrl);
  }

  getById(id: number): Observable<Purchase> {
    return this.http.get<Purchase>(`${this.apiUrl}/${id}`);
  }

  getBySupplier(supplierId: number): Observable<Purchase[]> {
    return this.http.get<Purchase[]>(`${this.apiUrl}/supplier/${supplierId}`);
  }

  addPayment(purchaseId: number, payment: AddPayment): Observable<PurchasePayment> {
    return this.http.post<PurchasePayment>(`${this.apiUrl}/${purchaseId}/payment`, payment);
  }

  getAllLedgers(): Observable<SupplierLedger[]> {
    return this.http.get<SupplierLedger[]>(`${this.apiUrl}/ledger`);
  }

  getSupplierLedger(supplierId: number): Observable<SupplierLedger> {
    return this.http.get<SupplierLedger>(`${this.apiUrl}/ledger/${supplierId}`);
  }
}
