import Fuse from '../js/fuse';

interface SearchItemData {
    categories: Array<string> | null;
    contents: string;
    date: string;
    permalink: string;
    tags: Array<string> | null;
    title: string;
    description: string;
    readingTime?: number;
}

interface SearchResult {
    item: SearchItemData;
    refIndex: number;
}

const show = (el: HTMLElement | null) => {
    if (el) el.style.display = 'block';
};

const hide = (el: HTMLElement | null) => {
    if (el) el.style.display = 'none';
};

const escapeHtml = (str: string) =>
    str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');

class Search {
    private searchInput = document.getElementById('search-query') as HTMLInputElement | null;
    private searchResults = document.getElementById('search-results');
    private articlesList = document.getElementById('articles-list');
    private filterItems = document.getElementsByClassName('filter-item') as HTMLCollectionOf<HTMLElement>;
    private searchFilter = new Map<string, string>();
    private fuse: any = null;

    constructor() {
        this.initFuse();
        this.bindInput();
        this.bindFilters();
    }

    private initFuse() {
        const fuseOptions = {
            shouldSort: true,
            threshold: 0.3,
            location: 0,
            distance: 100,
            maxPatternLength: 32,
            minMatchCharLength: 1,
            useExtendedSearch: true,
            keys: [
                { name: 'title', weight: 0.8 },
                { name: 'contents', weight: 0.5 },
                { name: 'tags', weight: 0.3 },
                { name: 'categories', weight: 0.3 },
                { name: 'description', weight: 0.4 }
            ]
        };

        fetch('/index.json')
            .then((response) => {
                if (response.status !== 200) {
                    console.error('[' + response.status + '] Error:', response.statusText);
                    return null;
                }
                return response.json();
            })
            .then((pages) => {
                if (!pages) return;
                this.fuse = new Fuse(pages, fuseOptions);
            })
            .catch((err) => {
                console.error('[Fetch] Error:', err);
            });
    }

    private bindInput() {
        if (!this.searchInput) return;
        this.searchInput.addEventListener('input', () => {
            const value = this.searchInput ? this.searchInput.value.trim() : '';
            this.executeSearch(this.buildSearchValue(value));
        });
    }

    private bindFilters() {
        Array.from(this.filterItems).forEach((el) => {
            el.addEventListener('click', () => {
                this.filterSelect(el);
            });
        });
    }

    private executeSearch(value: string | object) {
        const hasQuery = (typeof value === 'string' && value.length > 0) || typeof value === 'object';
        if (hasQuery) {
            hide(this.articlesList);
            show(this.searchResults);
        } else {
            hide(this.searchResults);
            show(this.articlesList);
            return;
        }

        if (!this.fuse || !this.searchResults) return;

        const result: Array<SearchResult> = this.fuse.search(value);
        if (result.length > 0) {
            this.populateResults(result);
        } else {
            this.searchResults.innerHTML = '<div class="search-empty">No dispatches matched that filter or query.</div>';
        }
    }

    private populateResults(results: Array<SearchResult>) {
        if (!this.searchResults) return;
        const cards = results.map(({ item }) => {
            const cat = item.categories && item.categories.length > 0 ? item.categories[0].toLowerCase() : 'post';
            const badgeMod = cat === 'tech' || cat === 'travel' || cat === 'music' ? `nb-badge--${cat}` : '';
            const readBadge = item.readingTime ? `<span>${item.readingTime} min</span>` : '';
            const desc = item.description ? `<p>${escapeHtml(item.description)}</p>` : '';
            return `
            <a class="post-card" href="${escapeHtml(item.permalink)}">
                <div class="post-row">
                    <div class="post-meta-col">
                        <span class="nb-badge ${badgeMod}">${escapeHtml(cat)}</span>
                        <time class="post-date">${escapeHtml(item.date)}</time>
                    </div>
                    <div class="post-content-col">
                        <h3>${escapeHtml(item.title)}</h3>
                        ${desc}
                    </div>
                    <div class="post-right-col">
                        ${readBadge}
                        <span class="post-arrow" aria-hidden="true">→</span>
                    </div>
                </div>
            </a>`;
        });
        this.searchResults.innerHTML = `<div class="posts">${cards.join('')}</div>`;
    }

    private buildSearchValue(value: string): string | object {
        const filter: Array<object> = [];
        if (this.searchFilter.size === 0 && value.length === 0) {
            return '';
        }
        this.searchFilter.forEach((v, k) => {
            if (v === 'categories') {
                filter.push({ categories: k });
            }
        });
        if (value && value.length > 0) {
            filter.push({
                $or: [
                    { title: value },
                    { contents: "'" + value },
                    { description: value },
                    { tags: value }
                ]
            });
        }
        return { $and: filter };
    }

    private filterSelect(el: HTMLElement) {
        const value = el.dataset.value || '';
        const type = el.dataset.type || '';
        if (el.classList.contains('active')) {
            this.searchFilter.delete(value);
            el.classList.remove('active');
        } else {
            this.searchFilter.set(value, type);
            el.classList.add('active');
        }
        const currentQuery = this.searchInput ? this.searchInput.value.trim() : '';
        this.executeSearch(this.buildSearchValue(currentQuery));
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => new Search());
} else {
    new Search();
}
