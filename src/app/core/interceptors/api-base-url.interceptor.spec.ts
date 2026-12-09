import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient, HttpClient, withInterceptors } from '@angular/common/http';
import { API_BASE_URL, apiBaseUrlInterceptor } from './api-base-url.interceptor';

describe('apiBaseUrlInterceptor', () => {
  function setup(baseUrl: string) {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([apiBaseUrlInterceptor])),
        provideHttpClientTesting(),
        { provide: API_BASE_URL, useValue: baseUrl }
      ]
    });

    return {
      httpClient: TestBed.inject(HttpClient),
      httpTesting: TestBed.inject(HttpTestingController)
    };
  }

  afterEach(() => {
    TestBed.inject(HttpTestingController).verify();
  });

  it('should prefix relative /api requests with the base URL', () => {
    const { httpClient, httpTesting } = setup('https://api.example.com');

    httpClient.get('/api/quizzes').subscribe();

    httpTesting.expectOne('https://api.example.com/api/quizzes').flush([]);
  });

  it('should ignore a trailing slash in the base URL', () => {
    const { httpClient, httpTesting } = setup('https://api.example.com/');

    httpClient.get('/api/quizzes').subscribe();

    httpTesting.expectOne('https://api.example.com/api/quizzes').flush([]);
  });

  it('should keep relative URLs when no base URL is configured', () => {
    const { httpClient, httpTesting } = setup('');

    httpClient.get('/api/quizzes').subscribe();

    httpTesting.expectOne('/api/quizzes').flush([]);
  });

  it('should not change non-API or absolute URLs', () => {
    const { httpClient, httpTesting } = setup('https://api.example.com');

    httpClient.get('/assets/config.json').subscribe();
    httpClient.get('https://other.example.com/api/x').subscribe();

    httpTesting.expectOne('/assets/config.json').flush({});
    httpTesting.expectOne('https://other.example.com/api/x').flush({});
  });
});
