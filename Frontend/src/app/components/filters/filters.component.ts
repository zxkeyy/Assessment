import { Component, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-filters',
  standalone: true,
  imports: [FormsModule],
  template: `
    <aside class="filters">
      <h2>Filters</h2>
      
      <div class="filters-row">
        <div class="filter-group">
          <label for="search">Search</label>
          <input 
            type="text" 
            id="search" 
            [(ngModel)]="search" 
            placeholder="Search articles..."
            (keyup.enter)="applyFilters()"
          />
        </div>

        <div class="filter-group">
          <label for="fromDate">From Date</label>
          <input 
            type="date" 
            id="fromDate" 
            [(ngModel)]="fromDate"
          />
        </div>

        <div class="filter-group">
          <label for="toDate">To Date</label>
          <input 
            type="date" 
            id="toDate" 
            [(ngModel)]="toDate"
          />
        </div>

        <div class="filter-group">
          <label for="sortBy">Sort By</label>
          <select id="sortBy" [(ngModel)]="sortBy">
          <option value="relevancy">Relevancy</option>
          <option value="popularity">Popularity</option>
            <option value="publishedAt">Published Date</option>
          </select>
        </div>

        <div class="filter-group">
          <label for="language">Language</label>
          <select id="language" [(ngModel)]="language">
            <option value="">All Languages</option>
            <option value="en">English</option>
            <option value="es">Spanish</option>
            <option value="fr">French</option>
            <option value="de">German</option>
            <option value="it">Italian</option>
            <option value="pt">Portuguese</option>
            <option value="nl">Dutch</option>
            <option value="ru">Russian</option>
            <option value="zh">Chinese</option>
          </select>
        </div>

        <div class="filter-actions">
          <button class="apply-btn" (click)="applyFilters()">Apply Filters</button>
          <button class="clear-btn" (click)="clearFilters()">Clear</button>
        </div>
      </div>
    </aside>
  `,
  styles: [`
    .filters {
      padding: 1.5rem;
      background: #fff;
      border-radius: 12px;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
      margin-bottom: 1rem;
    }

    h2 {
      margin: 0 0 1rem 0;
      font-size: 1.25rem;
      font-weight: 600;
      color: #1a1a2e;
    }

    .filters-row {
      display: flex;
      gap: 1rem;
      align-items: end;
      flex-wrap: wrap;
    }

    .filter-group {
      flex: 1;
      min-width: 150px;
    }

    .filter-actions {
      display: flex;
      gap: 0.75rem;
      align-items: end;
    }

    label {
      display: block;
      margin-bottom: 0.5rem;
      font-size: 0.875rem;
      font-weight: 500;
      color: #4a4a68;
    }

    input, select {
      width: 100%;
      padding: 0.75rem;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      font-size: 0.875rem;
      transition: border-color 0.2s, box-shadow 0.2s;
      background: #fafafa;
    }

    input:focus, select:focus {
      outline: none;
      border-color: #6366f1;
      box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1);
    }

    .apply-btn {
      padding: 0.875rem 1.5rem;
      background: #6366f1;
      color: white;
      border: none;
      border-radius: 8px;
      font-size: 0.875rem;
      font-weight: 500;
      cursor: pointer;
      transition: background 0.2s;
      white-space: nowrap;
    }

    .apply-btn:hover {
      background: #4f46e5;
    }

    .clear-btn {
      padding: 0.875rem 1.5rem;
      background: transparent;
      color: #6366f1;
      border: 1px solid #6366f1;
      border-radius: 8px;
      font-size: 0.875rem;
      font-weight: 500;
      cursor: pointer;
      transition: background 0.2s;
      white-space: nowrap;
    }

    .clear-btn:hover {
      background: #f0f0ff;
    }

    @media (max-width: 768px) {
      .filters-row {
        flex-direction: column;
        align-items: stretch;
      }

      .filter-group {
        min-width: unset;
      }

      .filter-actions {
        flex-direction: column;
        align-items: stretch;
      }

      .apply-btn, .clear-btn {
        width: 100%;
      }
    }
  `]
})
export class FiltersComponent {
  search = '';
  fromDate = '';
  toDate = '';
  sortBy = 'relevancy';
  language = '';

  filtersChanged = output<{
    q?: string;
    from?: string;
    to?: string;
    sortBy?: string;
    language?: string;
  }>();

  applyFilters() {
    this.filtersChanged.emit({
      q: this.search || undefined,
      from: this.fromDate || undefined,
      to: this.toDate || undefined,
      sortBy: this.sortBy || undefined,
      language: this.language || undefined
    });
  }

  clearFilters() {
    this.search = '';
    this.fromDate = '';
    this.toDate = '';
    this.sortBy = 'relevancy';
    this.language = '';
    this.applyFilters();
  }
}
