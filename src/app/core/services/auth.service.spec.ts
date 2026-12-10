import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { AuthService } from './auth.service';

function makeToken(payload: object): string {
  const encode = (value: object) =>
    btoa(JSON.stringify(value)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return `${encode({ alg: 'HS256', typ: 'JWT' })}.${encode(payload)}.signature`;
}

const inOneHour = () => Math.floor(Date.now() / 1000) + 3600;

describe('AuthService', () => {
  function createService(): { service: AuthService; http: HttpTestingController } {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    return { service: TestBed.inject(AuthService), http: TestBed.inject(HttpTestingController) };
  }

  beforeEach(() => localStorage.clear());
  afterEach(() => localStorage.clear());

  it('should mark administrators from the role claim after login', () => {
    const { service, http } = createService();

    service.login({ email: 'admin@example.com', password: 'password123' }).subscribe();
    http.expectOne('/api/auth/login').flush({
      token: makeToken({ sub: '1', exp: inOneHour(), role: 'Admin' }),
      email: 'admin@example.com'
    });

    expect(service.isAuthenticated()).toBe(true);
    expect(service.isAdmin()).toBe(true);
  });

  it('should not mark regular users as administrators', () => {
    const { service, http } = createService();

    service.login({ email: 'user@example.com', password: 'password123' }).subscribe();
    http.expectOne('/api/auth/login').flush({
      token: makeToken({ sub: '2', exp: inOneHour() }),
      email: 'user@example.com'
    });

    expect(service.isAuthenticated()).toBe(true);
    expect(service.isAdmin()).toBe(false);
  });

  it('should discard an expired token stored from a previous visit', () => {
    localStorage.setItem('quiz_app_token', makeToken({ sub: '3', exp: Math.floor(Date.now() / 1000) - 10 }));

    const { service } = createService();

    expect(service.isAuthenticated()).toBe(false);
    expect(service.getToken()).toBeNull();
    expect(localStorage.getItem('quiz_app_token')).toBeNull();
  });

  it('should restore a valid session from storage', () => {
    localStorage.setItem('quiz_app_token', makeToken({ sub: '4', exp: inOneHour(), role: ['Admin'] }));

    const { service } = createService();

    expect(service.isAuthenticated()).toBe(true);
    expect(service.isAdmin()).toBe(true);
    expect(service.hasValidSession()).toBe(true);
  });
});
