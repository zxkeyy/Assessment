import { TestBed } from '@angular/core/testing';
import { ArticleCacheService } from './article-cache.service';
import { ArticleFilters, ArticleResponse } from './article.service';
import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest';

describe('ArticleCacheService', () => {
  let service: ArticleCacheService;

  const mockFilters: ArticleFilters = { q: 'angular' };
  const mockResponse: ArticleResponse = {
    articles: [],
    totalResults: 0,
    page: 1,
    pageSize: 10
  };

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ArticleCacheService);
    sessionStorage.clear();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should store and retrieve data', () => {
    service.setCached(mockFilters, mockResponse);
    const result = service.getCached(mockFilters);
    expect(result).toEqual(mockResponse);
  });

  it('should return null if cache is empty', () => {
    const result = service.getCached({ q: 'not-cached' });
    expect(result).toBeNull();
  });

  it('should return null and clear cache if data is expired', () => {
    service.setCached(mockFilters, mockResponse);
    // Advance time by 6 minutes (duration is 5 mins)
    vi.advanceTimersByTime(6 * 60 * 1000);

    const result = service.getCached(mockFilters);
    expect(result).toBeNull();
  });

  it('should clear all cache entries', () => {
    service.setCached(mockFilters, mockResponse);
    service.clearAll();
    expect(service.getCached(mockFilters)).toBeNull();
  });
});