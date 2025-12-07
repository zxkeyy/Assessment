import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { ArticleService, ArticleResponse } from './article.service';
import { ArticleCacheService } from './article-cache.service';
import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest';

describe('ArticleService', () => {
  let service: ArticleService;
  let httpMock: HttpTestingController;
  let cacheServiceSpy: any;

  // Dummy data
  const mockResponse: ArticleResponse = {
    articles: [],
    totalResults: 1,
    page: 1,
    pageSize: 10
  };

  beforeEach(() => {
    // Create a mock for the Cache Service
    cacheServiceSpy = {
      getCached: vi.fn(),
      setCached: vi.fn(),
      clearAll: vi.fn(),
      clearExpired: vi.fn()
    };

    TestBed.configureTestingModule({
      providers: [
        ArticleService,
        provideHttpClient(),
        provideHttpClientTesting(), // New Angular syntax for HTTP testing
        // Provide the mock instead of the real cache service
        { provide: ArticleCacheService, useValue: cacheServiceSpy }
      ]
    });

    service = TestBed.inject(ArticleService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify(); // Ensure no open HTTP requests remain
  });

  it('should return cached data and NOT call API if cache exists', () => {
    // Simulate finding data in the cache
    cacheServiceSpy.getCached.mockReturnValue(mockResponse);

    service.getArticles({ q: 'test' }).subscribe(data => {
      expect(data).toEqual(mockResponse);
    });

    // Verify no HTTP request was made
    httpMock.expectNone('http://localhost:8000/api/articles/?q=test');
  });

  it('should call API and cache the result if cache is missing', () => {
    // Simulate cache miss (return null)
    cacheServiceSpy.getCached.mockReturnValue(null);

    service.getArticles({ q: 'test' }).subscribe(data => {
      expect(data).toEqual(mockResponse);
    });

    // Verify HTTP request was made
    const req = httpMock.expectOne(req => req.url.includes('api/articles'));
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('q')).toBe('test');

    // Simulate server response
    req.flush(mockResponse);

    // Verify data was saved to cache
    expect(cacheServiceSpy.setCached).toHaveBeenCalledWith({ q: 'test' }, mockResponse);
  });

  it('should handle API errors gracefully', () => {
    cacheServiceSpy.getCached.mockReturnValue(null);

    service.getArticles({ q: 'error-test' }).subscribe({
      next: () => expect.fail('Should have failed'),
      error: (err) => {
        expect(err.message).toContain('Server error occurred');
      }
    });

    const req = httpMock.expectOne(req => req.url.includes('api/articles'));
    
    // Simulate a 500 server error
    req.flush('Server Error', { status: 500, statusText: 'Internal Server Error' });
  });
});