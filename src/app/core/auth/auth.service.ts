import { Injectable } from '@angular/core';
import { BehaviorSubject, tap } from 'rxjs';
import { ApiClient } from '../api/api-client';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private tokenKey = 'daemonbox_token';
  private authState = new BehaviorSubject<boolean>(this.hasToken());

  auth$ = this.authState.asObservable();

  constructor(private api: ApiClient) {}

  login(username: string, password: string) {
    return this.api.post<{ token: string }>('/auth/login', {
      username,
      password
    }).pipe(
      tap((res: any) => {
        if (res?.token) {
          localStorage.setItem(this.tokenKey, res.token);
          this.authState.next(true);
        }
      })
    );
  }

  logout() {
    localStorage.removeItem(this.tokenKey);
    this.authState.next(false);
  }

  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  isAuthenticated(): boolean {
    return !!this.getToken();
  }

  private hasToken() {
    return this.isAuthenticated();
  }
}
