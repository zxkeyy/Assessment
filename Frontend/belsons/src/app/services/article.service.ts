import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams, HttpErrorResponse } from '@angular/common/http';
import { Observable, of, throwError } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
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

export interface ApiError {
  error: string;
  code: string;
  status: string;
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
      }),
      catchError((error: HttpErrorResponse) => {
        return throwError(() => this.handleError(error));
      })
    );
  }

  private handleError(error: HttpErrorResponse): { message: string; code?: string } {
    // Check if it's a NewsAPI error response
    if (error.error && error.error.error) {
      const apiError = error.error as ApiError;
      return {
        message: this.formatErrorMessage(apiError.error, apiError.code),
        code: apiError.code
      };
    }

    // Handle other HTTP errors
    if (error.status === 0) {
      return { message: 'Unable to connect to the server. Please check your internet connection.' };
    }

    if (error.status === 404) {
      return { message: 'The requested resource was not found.' };
    }

    if (error.status === 500) {
      return { message: 'Server error occurred. Please try again later.' };
    }

    if (error.status === 503) {
      return { message: 'Service temporarily unavailable. Please try again later.' };
    }

    // Generic error message
    return { 
      message: error.error?.message || error.message || 'An unexpected error occurred. Please try again.'
    };
  }

  private formatErrorMessage(errorMessage: string, code: string): string {
    // Make error messages more user-friendly
    const errorMappings: { [key: string]: string } = {
      'parametersMissing': 'Required search parameters are missing.',
      'apiKeyMissing': 'API key configuration error. Please contact support.',
      'apiKeyInvalid': 'API key configuration error. Please contact support.',
      'apiKeyDisabled': 'News service is temporarily unavailable.',
      'rateLimited': 'Too many requests. You have exceeded the allowed request limit for your NewsAPI account.',
      'sourcesTooMany': 'Too many news sources selected. Please select fewer sources.',
      'sourceDoesNotExist': 'One or more selected news sources do not exist.',
      'timeout': 'Request timed out. Please try again.',
      'requestException': 'Unable to fetch news. Please check your connection.',
      'invalidResponse': 'Invalid response from news service. Please try again.'
    };

    // Return mapped message if available, otherwise use the original
    return errorMappings[code] || errorMessage;
  }

  clearCache(): void {
    this.cache.clearAll();
  }

  clearExpiredCache(): void {
    this.cache.clearExpired();
  }
}