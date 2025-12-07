import { Component, inject, OnInit, signal, OnDestroy } from '@angular/core';
import { FiltersComponent } from './components/filters/filters.component';
import { ArticleCardComponent } from './components/article-card/article-card.component';
import { ArticleService, Article, ArticleFilters } from './services/article.service';

@Component({
  selector: 'app-root',
  imports: [FiltersComponent, ArticleCardComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit, OnDestroy {
  private articleService = inject(ArticleService);
  private scrollListener: (() => void) | null = null;

  articles = signal<Article[]>([]);
  loading = signal(false);
  loadingMore = signal(false);
  error = signal<string | null>(null);
  errorCode = signal<string | null>(null);
  loadingMoreError = signal<string | null>(null);
  totalResults = signal(0);
  currentFilters = signal<ArticleFilters>({});
  currentPage = signal(1);
  hasMorePages = signal(true);

  ngOnInit() {
    // Clear expired cache entries on startup
    this.articleService.clearExpiredCache();
    
    this.loadArticles();
    this.setupInfiniteScroll();
  }

  ngOnDestroy() {
    // Clean up scroll listener
    if (this.scrollListener) {
      window.removeEventListener('scroll', this.scrollListener as any);
    }
  }

  private setupInfiniteScroll() {
    // Create a bound function so we can remove it later
    this.scrollListener = () => {
      if (this.shouldLoadMore()) {
        console.log('Scroll triggered loading more articles...');
        this.loadMoreArticles();
      }
    };
    
    window.addEventListener('scroll', this.scrollListener);
  }

  private shouldLoadMore(): boolean {
    if (!this.hasMorePages() || this.loadingMore() || this.loading()) {
      return false;
    }

    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    const windowHeight = window.innerHeight;
    const documentHeight = document.documentElement.scrollHeight;
    
    // Load more when user is within 200px of the bottom
    const distanceFromBottom = documentHeight - (scrollTop + windowHeight);
    return distanceFromBottom < 200;
  }

  private removeDuplicates(articles: Article[]): Article[] {
    const seen = new Set<string>();
    return articles.filter(article => {
      if (seen.has(article.url)) {
        return false;
      }
      seen.add(article.url);
      return true;
    });
  }

  loadArticles(reset: boolean = true, useCache: boolean = true) {
    if (reset) {
      this.currentPage.set(1);
      this.hasMorePages.set(true);
      this.articles.set([]);
      this.loading.set(true);
    } else {
      this.loadingMore.set(true);
    }
    
    this.error.set(null);
    this.errorCode.set(null);
    this.loadingMoreError.set(null);
    
    const filters = {
      ...this.currentFilters(),
      page: this.currentPage(),
      pageSize: 15
    };

    this.articleService.getArticles(filters, useCache).subscribe({
      next: (response) => {
        if (reset) {
          // Remove duplicates from initial load
          const uniqueArticles = this.removeDuplicates(response.articles);
          this.articles.set(uniqueArticles);
        } else {
          // Filter out duplicates when appending new articles
          this.articles.update(articles => {
            const existingUrls = new Set(articles.map(a => a.url));
            const newArticles = response.articles.filter(a => !existingUrls.has(a.url));
            return [...articles, ...newArticles];
          });
        }
        
        this.totalResults.set(response.totalResults);
        this.loading.set(false);
        this.loadingMore.set(false);
        
        const totalPages = Math.ceil(response.totalResults / 15);
        this.hasMorePages.set(this.currentPage() < totalPages);
      },
      error: (err: { message: string; code?: string }) => {
        console.error('Error loading articles:', err);
        
        if (!reset) {
          // Error while loading more articles
          this.loadingMoreError.set(err.message);
        } else {
          // Error on initial load or filter change
          this.error.set(err.message);
          this.errorCode.set(err.code || null);
        }
        
        this.loading.set(false);
        this.loadingMore.set(false);
      }
    });
  }

  loadMoreArticles() {
    if (this.loadingMore() || this.loading() || !this.hasMorePages()) {
      return;
    }
    
    this.currentPage.update(page => page + 1);
    this.loadArticles(false, true); // Use cache for pagination
  }

  onFiltersChanged(filters: ArticleFilters) {
    this.currentFilters.set(filters);
    this.loadArticles(true, true); // Use cache for filter changes
  }

  refreshArticles() {
    // Force refresh by bypassing cache
    this.loadArticles(true, false);
  }

  clearCache() {
    this.articleService.clearCache();
    console.log('Cache cleared successfully');
  }

  retryLoad() {
    // Retry with the same filters but bypass cache
    this.loadArticles(true, false);
  }

  isRateLimitError(): boolean {
    return this.errorCode() === 'rateLimited';
  }

  isConfigError(): boolean {
    const code = this.errorCode();
    return code === 'apiKeyMissing' || code === 'apiKeyInvalid' || code === 'apiKeyDisabled';
  }
}