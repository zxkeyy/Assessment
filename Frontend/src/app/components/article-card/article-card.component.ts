import { Component, input, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Article } from '../../services/article.service';

@Component({
  selector: 'app-article-card',
  standalone: true,
  imports: [DatePipe],
  template: `
    <article class="card">
      <img [src]="getImageSrc()" [alt]="article().title" class="card-image" (error)="onImageError()" />
      <div class="card-content">
        <span class="card-source">{{ article().source.name }}</span>
        <h3 class="card-title">{{ article().title }}</h3>
        <p class="card-description">{{ article().description || 'No description available' }}</p>
        <div class="card-footer">
          <span class="card-date">{{ article().publishedAt | date:'MMM d, yyyy' }}</span>
          <a [href]="article().url" target="_blank" rel="noopener" class="card-link">Read more →</a>
        </div>
      </div>
    </article>
  `,
  styles: [`
    .card {
      background: #fff;
      border-radius: 12px;
      overflow: hidden;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
      transition: transform 0.2s, box-shadow 0.2s;
      display: flex;
      flex-direction: column;
    }

    .card:hover {
      transform: translateY(-4px);
      box-shadow: 0 12px 24px rgba(0, 0, 0, 0.1);
    }

    .card-image {
      width: 100%;
      height: 180px;
      object-fit: cover;
    }

    .card-content {
      padding: 1.25rem;
      display: flex;
      flex-direction: column;
      flex: 1;
    }

    .card-source {
      font-size: 0.75rem;
      font-weight: 600;
      color: #6366f1;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      margin-bottom: 0.5rem;
    }

    .card-title {
      margin: 0 0 0.75rem 0;
      font-size: 1rem;
      font-weight: 600;
      color: #1a1a2e;
      line-height: 1.4;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .card-description {
      margin: 0 0 1rem 0;
      font-size: 0.875rem;
      color: #64748b;
      line-height: 1.6;
      display: -webkit-box;
      -webkit-line-clamp: 3;
      -webkit-box-orient: vertical;
      overflow: hidden;
      flex: 1;
    }

    .card-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-top: 1rem;
      border-top: 1px solid #f1f5f9;
    }

    .card-date {
      font-size: 0.75rem;
      color: #94a3b8;
    }

    .card-link {
      font-size: 0.875rem;
      color: #6366f1;
      text-decoration: none;
      font-weight: 500;
      transition: color 0.2s;
    }

    .card-link:hover {
      color: #4f46e5;
    }
  `]
})
export class ArticleCardComponent {
  article = input.required<Article>();
  useFallbackImage = signal(false);

  getImageSrc(): string {
    if (this.useFallbackImage() || !this.article().urlToImage) {
      return '/fallback-image.png';
    }
    return this.article().urlToImage!;
  }

  onImageError() {
    this.useFallbackImage.set(true);
  }
}
