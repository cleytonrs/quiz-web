import { Injectable, OnDestroy, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { AuthResult, LoginRequest, RegisterRequest } from '../../shared/models/auth.models';
import { decodeJwtPayload, hasRole, isTokenExpired } from '../utils/jwt';

export const ADMIN_ROLE = 'Admin';

@Injectable({
  providedIn: 'root'
})
export class AuthService implements OnDestroy {
  private readonly TOKEN_KEY = 'quiz_app_token';
  private readonly EMAIL_KEY = 'quiz_app_email';

  private readonly _isAuthenticated = signal<boolean>(false);
  private readonly _isAdmin = signal<boolean>(false);
  private expiryTimer: ReturnType<typeof setTimeout> | null = null;

  readonly isAuthenticated = this._isAuthenticated.asReadonly();
  /** UI hint only: admin-only endpoints are still enforced by the API. */
  readonly isAdmin = this._isAdmin.asReadonly();

  constructor(private http: HttpClient) {
    this.restoreSession();
  }

  register(request: RegisterRequest): Observable<AuthResult> {
    return this.http.post<AuthResult>('/api/auth/register', request).pipe(
      tap(result => this.storeAuth(result))
    );
  }

  login(request: LoginRequest): Observable<AuthResult> {
    return this.http.post<AuthResult>('/api/auth/login', request).pipe(
      tap(result => this.storeAuth(result))
    );
  }

  logout(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.EMAIL_KEY);
    this.clearExpiryTimer();
    this._isAuthenticated.set(false);
    this._isAdmin.set(false);
  }

  /** Returns the token only while it is still valid; expired sessions are cleared. */
  getToken(): string | null {
    const token = localStorage.getItem(this.TOKEN_KEY);
    if (token && isTokenExpired(decodeJwtPayload(token))) {
      this.logout();
      return null;
    }
    return token;
  }

  getEmail(): string | null {
    return localStorage.getItem(this.EMAIL_KEY);
  }

  /** Re-checks the token expiry right now (used by the route guards). */
  hasValidSession(): boolean {
    return this.getToken() !== null;
  }

  ngOnDestroy(): void {
    this.clearExpiryTimer();
  }

  private restoreSession(): void {
    const token = localStorage.getItem(this.TOKEN_KEY);
    if (!token) {
      return;
    }

    if (isTokenExpired(decodeJwtPayload(token))) {
      this.logout();
      return;
    }

    this.applySession(token);
  }

  private storeAuth(result: AuthResult): void {
    localStorage.setItem(this.TOKEN_KEY, result.token);
    localStorage.setItem(this.EMAIL_KEY, result.email);
    this.applySession(result.token);
  }

  private applySession(token: string): void {
    const payload = decodeJwtPayload(token);
    this._isAuthenticated.set(true);
    this._isAdmin.set(hasRole(payload, ADMIN_ROLE));
    this.scheduleExpiry(payload?.exp);
  }

  /** Signs the user out in the UI as soon as the token expires. */
  private scheduleExpiry(exp: number | undefined): void {
    this.clearExpiryTimer();
    if (!exp) {
      return;
    }
    const delay = exp * 1000 - Date.now();
    // setTimeout overflows above ~24.8 days; the guards re-check the expiry anyway
    if (delay > 0 && delay < 2_147_483_647) {
      this.expiryTimer = setTimeout(() => this.logout(), delay);
    }
  }

  private clearExpiryTimer(): void {
    if (this.expiryTimer !== null) {
      clearTimeout(this.expiryTimer);
      this.expiryTimer = null;
    }
  }
}
