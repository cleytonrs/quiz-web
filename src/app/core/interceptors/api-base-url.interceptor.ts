import { HttpInterceptorFn } from '@angular/common/http';
import { InjectionToken, inject } from '@angular/core';
import { environment } from '../../../environments/environment';

/**
 * Base URL of the quiz-api. Defaults to the value of the active environment file,
 * so services can keep using relative paths such as '/api/quizzes'.
 */
export const API_BASE_URL = new InjectionToken<string>('API_BASE_URL', {
  providedIn: 'root',
  factory: () => environment.apiBaseUrl
});

/**
 * Prefixes relative '/api' requests with the configured API base URL.
 * Absolute URLs and non-API requests are left untouched.
 */
export const apiBaseUrlInterceptor: HttpInterceptorFn = (req, next) => {
  const baseUrl = inject(API_BASE_URL).replace(/\/+$/, '');

  if (!baseUrl || !req.url.startsWith('/api')) {
    return next(req);
  }

  return next(req.clone({ url: `${baseUrl}${req.url}` }));
};
