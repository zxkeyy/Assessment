import { Injectable } from '@angular/core';
import { ArticleResponse, ArticleFilters } from './article.service';

interface CacheEntry {
  data: ArticleResponse;
  timestamp: number;
  filters: ArticleFilters;
}

@Injectable({
  providedIn: 'root'
})
export class ArticleCacheService {
  private readonly CACHE_PREFIX = 'article_cache_';
  private readonly CACHE_DURATION = 5 * 60 * 1000; // 5 minutes
  private readonly MAX_CACHE_ENTRIES = 20;
  private storageAvailable = true;

  constructor() {
    this.checkStorageAvailability();
  }

  private isOnline(): boolean {
    return navigator.onLine;
  }

  private checkStorageAvailability(): void {
    try {
      const test = '__storage_test__';
      sessionStorage.setItem(test, test);
      sessionStorage.removeItem(test);
      this.storageAvailable = true;
    } catch (e) {
      this.storageAvailable = false;
      console.warn('Session storage not available, caching disabled');
    }
  }

  private generateCacheKey(filters: ArticleFilters): string {
    // Create a consistent key from filters
    const keyObj = {
      q: filters.q || '',
      from: filters.from || '',
      to: filters.to || '',
      sortBy: filters.sortBy || '',
      language: filters.language || '',
      page: filters.page || 1,
      pageSize: filters.pageSize || 15
    };
    return this.CACHE_PREFIX + JSON.stringify(keyObj);
  }

  getCached(filters: ArticleFilters): ArticleResponse | null {
    if (!this.storageAvailable) {
      return null;
    }

    try {
      const key = this.generateCacheKey(filters);
      const cached = sessionStorage.getItem(key);
      
      if (!cached) {
        return null;
      }

      const entry: CacheEntry = JSON.parse(cached);
      const now = Date.now();

      // Check if cache is still valid
      if (now - entry.timestamp > this.CACHE_DURATION) {
        sessionStorage.removeItem(key);
        return null;
      }

      console.log('Cache hit for filters:', filters);
      return entry.data;
    } catch (e) {
      console.error('Error reading from cache:', e);
      return null;
    }
  }

  setCached(filters: ArticleFilters, data: ArticleResponse): void {
    if (!this.storageAvailable) {
      return;
    }

    try {
      const key = this.generateCacheKey(filters);
      const entry: CacheEntry = {
        data,
        timestamp: Date.now(),
        filters
      };

      sessionStorage.setItem(key, JSON.stringify(entry));
      this.cleanupOldEntries();
    } catch (e) {
      // If storage is full, clear old entries and try again
      if (e instanceof DOMException && e.name === 'QuotaExceededError') {
        this.clearOldestEntries(5);
        try {
          const key = this.generateCacheKey(filters);
          const entry: CacheEntry = {
            data,
            timestamp: Date.now(),
            filters
          };
          sessionStorage.setItem(key, JSON.stringify(entry));
        } catch (retryError) {
          console.error('Failed to cache after cleanup:', retryError);
        }
      } else {
        console.error('Error writing to cache:', e);
      }
    }
  }

  private cleanupOldEntries(): void {
    if (!this.storageAvailable || !this.isOnline()) {
      return; // Don't cleanup when offline for testing
    }

    try {
      const keys: string[] = [];
      for (let i = 0; i < sessionStorage.length; i++) {
        const key = sessionStorage.key(i);
        if (key && key.startsWith(this.CACHE_PREFIX)) {
          keys.push(key);
        }
      }

      // If we have too many entries, remove the oldest ones
      if (keys.length > this.MAX_CACHE_ENTRIES) {
        const entries = keys.map(key => {
          try {
            const data = sessionStorage.getItem(key);
            const entry: CacheEntry = data ? JSON.parse(data) : null;
            return { key, timestamp: entry?.timestamp || 0 };
          } catch {
            return { key, timestamp: 0 };
          }
        });

        // Sort by timestamp (oldest first)
        entries.sort((a, b) => a.timestamp - b.timestamp);

        // Remove oldest entries
        const toRemove = entries.slice(0, keys.length - this.MAX_CACHE_ENTRIES);
        toRemove.forEach(entry => sessionStorage.removeItem(entry.key));
      }
    } catch (e) {
      console.error('Error cleaning up cache:', e);
    }
  }

  private clearOldestEntries(count: number): void {
    if (!this.storageAvailable || !this.isOnline()) {
      return; // Don't clear when offline for testing
    }

    try {
      const keys: string[] = [];
      for (let i = 0; i < sessionStorage.length; i++) {
        const key = sessionStorage.key(i);
        if (key && key.startsWith(this.CACHE_PREFIX)) {
          keys.push(key);
        }
      }

      const entries = keys.map(key => {
        try {
          const data = sessionStorage.getItem(key);
          const entry: CacheEntry = data ? JSON.parse(data) : null;
          return { key, timestamp: entry?.timestamp || 0 };
        } catch {
          return { key, timestamp: 0 };
        }
      });

      // Sort by timestamp (oldest first)
      entries.sort((a, b) => a.timestamp - b.timestamp);

      // Remove the specified number of oldest entries
      entries.slice(0, count).forEach(entry => {
        sessionStorage.removeItem(entry.key);
      });
    } catch (e) {
      console.error('Error clearing oldest entries:', e);
    }
  }

  clearAll(): void {
    if (!this.storageAvailable) {
      return;
    }

    try {
      const keys: string[] = [];
      for (let i = 0; i < sessionStorage.length; i++) {
        const key = sessionStorage.key(i);
        if (key && key.startsWith(this.CACHE_PREFIX)) {
          keys.push(key);
        }
      }
      keys.forEach(key => sessionStorage.removeItem(key));
      console.log('Cache cleared');
    } catch (e) {
      console.error('Error clearing cache:', e);
    }
  }

  clearExpired(): void {
    if (!this.storageAvailable || !this.isOnline()) {
      return; // Don't clear expired entries when offline for testing
    }

    try {
      const now = Date.now();
      const keys: string[] = [];
      
      for (let i = 0; i < sessionStorage.length; i++) {
        const key = sessionStorage.key(i);
        if (key && key.startsWith(this.CACHE_PREFIX)) {
          keys.push(key);
        }
      }

      keys.forEach(key => {
        try {
          const data = sessionStorage.getItem(key);
          if (data) {
            const entry: CacheEntry = JSON.parse(data);
            if (now - entry.timestamp > this.CACHE_DURATION) {
              sessionStorage.removeItem(key);
            }
          }
        } catch {
          // If parsing fails, remove the corrupted entry
          sessionStorage.removeItem(key);
        }
      });
    } catch (e) {
      console.error('Error clearing expired cache:', e);
    }
  }
}