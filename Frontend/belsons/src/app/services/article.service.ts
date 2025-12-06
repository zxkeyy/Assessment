import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { tap } from 'rxjs/operators';
import { ArticleCacheService } from './article-cache.service';

export interface Article {
  title: string;
  description: string | null;
  content: string | null;
  url: string;
  urlToImage: string | null;
  author: string | null;
  source: { id: string | null; name: string };
  publishedAt: string;
}

export interface ArticleResponse {
  articles: Article[];
  totalResults: number;
  page: number;
  pageSize: number;
}

export interface ArticleFilters {
  q?: string;
  from?: string;
  to?: string;
  sortBy?: string;
  language?: string;
  page?: number;
  pageSize?: number;
}

@Injectable({
  providedIn: 'root'
})
export class ArticleService {
  private http = inject(HttpClient);
  private cache = inject(ArticleCacheService);
  private apiUrl = 'http://localhost:8000/api/articles/';

  getArticles(filters: ArticleFilters = {}, useCache: boolean = true): Observable<ArticleResponse> {
    // Try to get from cache first
    if (useCache) {
      const cached = this.cache.getCached(filters);
      if (cached) {
        return of(cached);
      }
    }

    // Build HTTP params
    let params = new HttpParams();
    
    if (filters.q) params = params.set('q', filters.q);
    if (filters.from) params = params.set('from', filters.from);
    if (filters.to) params = params.set('to', filters.to);
    if (filters.sortBy) params = params.set('sortBy', filters.sortBy);
    if (filters.language) params = params.set('language', filters.language);
    if (filters.page) params = params.set('page', filters.page.toString());
    if (filters.pageSize) params = params.set('pageSize', filters.pageSize.toString());

    // Fetch from API and cache the result
    return this.http.get<ArticleResponse>(this.apiUrl, { params }).pipe(
      tap(response => {
        if (useCache) {
          this.cache.setCached(filters, response);
        }
      })
    );
  }

  clearCache(): void {
    this.cache.clearAll();
  }

  clearExpiredCache(): void {
    this.cache.clearExpired();
  }
}