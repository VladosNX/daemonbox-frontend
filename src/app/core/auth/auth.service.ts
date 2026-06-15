import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { map, tap } from 'rxjs/operators';
import { ApiClient } from '../api/api-client';
import { LoginResponse, User } from '../../shared/models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private tokenKey = 'daemonbox_token';
  private userKey = 'daemonbox_user';
  private authState = new BehaviorSubject<boolean>(this.hasToken());

  auth$ = this.authState.asObservable();

  constructor(private api: ApiClient) {}

  login(username: string, password: string) {
    return this.api.post<LoginResponse>('/auth/login', {
      username,
      password
    }).pipe(
      tap((res: LoginResponse) => {
        if (res?.token) {
          localStorage.setItem(this.tokenKey, res.token);
          if (res.user) {
            localStorage.setItem(this.userKey, JSON.stringify(res.user));
          }
          this.authState.next(true);
        }
      })
    );
  }

  logout() {
    if (this.getToken()) {
      this.api.post<{ message: string }>('/auth/logout').subscribe({
        complete: () => this.clearLocalAuth(),
        error: () => this.clearLocalAuth()
      });
    } else {
      this.clearLocalAuth();
    }
  }

  me(): Observable<User> {
    return this.api.get<{ user: User }>('/auth/me')
      .pipe(map(res => {
        localStorage.setItem(this.userKey, JSON.stringify(res.user));
        return res.user;
      }));
  }

  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  getUser(): User | null {
    const raw = localStorage.getItem(this.userKey);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as User;
    } catch {
      return null;
    }
  }

  isAuthenticated(): boolean {
    return !!this.getToken();
  }

  /** Clears local auth state without calling the logout API. Used by the 401 interceptor. */
  clearLocalAuth() {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.userKey);
    this.authState.next(false);
  }

  private hasToken() {
    return this.isAuthenticated();
  }
}
