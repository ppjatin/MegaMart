import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Sale, CreateSale, SalesReport } from '../models/models';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class SaleService {
  private apiUrl = `${environment.apiUrl}/sales`;

  constructor(private http: HttpClient) {}

  create(sale: CreateSale): Observable<Sale> {
    return this.http.post<Sale>(this.apiUrl, sale);
  }

  getAll(): Observable<Sale[]> {
    return this.http.get<Sale[]>(this.apiUrl);
  }

  getById(id: number): Observable<Sale> {
    return this.http.get<Sale>(`${this.apiUrl}/${id}`);
  }

  getDailyReport(date: string): Observable<SalesReport[]> {
    return this.http.get<SalesReport[]>(`${this.apiUrl}/daily?date=${date}`);
  }

  getMonthlyReport(year: number, month: number): Observable<SalesReport[]> {
    return this.http.get<SalesReport[]>(`${this.apiUrl}/monthly?year=${year}&month=${month}`);
  }

  getByCustomer(customerId: number): Observable<Sale[]> {
    return this.http.get<Sale[]>(`${this.apiUrl}/customer/${customerId}`);
  }
}
