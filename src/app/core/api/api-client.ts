import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  error?: { code: string; message: string };
}

@Injectable({ providedIn: 'root' })
export class ApiClient {
  private baseUrl = environment.baseUrl;

  constructor(private http: HttpClient) {}

  private url(path: string): string {
    // ensures no double slashes
    return `${this.baseUrl}${path.startsWith('/') ? path : '/' + path}`;
  }

  get<T>(path: string) {
    return this.http
      .get<ApiResponse<T>>(this.url(path))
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
