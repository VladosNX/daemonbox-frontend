import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { environment } from '../../environments/environment';

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  error?: { code: string; message: string };
}

@Injectable({ providedIn: 'root' })
export class ApiService {
  private baseUrl = environment.baseUrl;

  constructor(private http: HttpClient) {}

  private url(path: string): string {
    return `${this.baseUrl}${path.startsWith('/') ? path : '/' + path}`;
  }

  private toParams(params?: Record<string, string | number | boolean>): HttpParams | undefined {
    if (!params) return undefined;
    let httpParams = new HttpParams();
    for (const [key, value] of Object.entries(params)) {
      httpParams = httpParams.set(key, String(value));
    }
    return httpParams;
  }

  get<T>(path: string, params?: Record<string, string | number | boolean>) {
    return this.http
      .get<ApiResponse<T>>(this.url(path), { params: this.toParams(params) })
      .pipe(map(res => this.unwrap(res)));
  }

  post<T>(path: string, body?: any) {
    return this.http
      .post<ApiResponse<T>>(this.url(path), body)
      .pipe(map(res => this.unwrap(res)));
  }

  private unwrap<T>(res: ApiResponse<T>) {
    if (!res.success) {
      throw res.error;
    }
    return res.data;
  }
}
