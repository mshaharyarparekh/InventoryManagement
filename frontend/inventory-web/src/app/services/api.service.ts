import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { LoadingService } from './loading.service';
import { Observable, finalize } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ApiService {
	private readonly baseUrl = this.getApiUrl();
	private loading = inject(LoadingService);

	private getApiUrl(): string {
		// Check if we're in production (Railway deployment)
		if (window.location.hostname.includes('railway.app')) {
			// In production, use environment variable or default to relative path
			return (window as any).env?.API_URL || '/api';
		}
		// In development, use proxy
		return '/api';
	}

	constructor(private http: HttpClient) {}

	get<T>(path: string, params?: Record<string, any>, showLoading = true): Observable<T> {
		if (showLoading) this.loading.show('Loading...');
		
		let httpParams = new HttpParams();
		if (params) {
			Object.entries(params).forEach(([k, v]) => {
				if (v !== undefined && v !== null) httpParams = httpParams.set(k, String(v));
			});
		}
		return this.http.get<T>(`${this.baseUrl}${path}`, { params: httpParams })
			.pipe(finalize(() => { if (showLoading) this.loading.hide(); }));
	}

	getBlob(path: string, params?: Record<string, any>, showLoading = true) {
		if (showLoading) this.loading.show('Downloading...');
		
		let httpParams = new HttpParams();
		if (params) {
			Object.entries(params).forEach(([k, v]) => {
				if (v !== undefined && v !== null) httpParams = httpParams.set(k, String(v));
			});
		}
		return this.http.get(`${this.baseUrl}${path}`, { params: httpParams, responseType: 'blob' })
			.pipe(finalize(() => { if (showLoading) this.loading.hide(); }));
	}

	post<T>(path: string, body: any, showLoading = true): Observable<T> {
		if (showLoading) this.loading.show('Saving...');
		
		return this.http.post<T>(`${this.baseUrl}${path}`, body)
			.pipe(finalize(() => { if (showLoading) this.loading.hide(); }));
	}

	put<T>(path: string, body: any, showLoading = true): Observable<T> {
		if (showLoading) this.loading.show('Updating...');
		
		return this.http.put<T>(`${this.baseUrl}${path}`, body)
			.pipe(finalize(() => { if (showLoading) this.loading.hide(); }));
	}

	delete(path: string, showLoading = true) {
		if (showLoading) this.loading.show('Deleting...');
		
		return this.http.delete(`${this.baseUrl}${path}`)
			.pipe(finalize(() => { if (showLoading) this.loading.hide(); }));
	}
}
