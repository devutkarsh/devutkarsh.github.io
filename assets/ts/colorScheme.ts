type colorScheme = 'light' | 'dark' | 'auto';

class ThemeColorScheme {
    private localStorageKey = 'ThemeColorScheme';
    private currentScheme: colorScheme;
    private systemPreferScheme: colorScheme;

    constructor(toggleEl: HTMLElement | null) {
        this.systemPreferScheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
        this.bindMatchMedia();
        this.currentScheme = this.getSavedScheme();
        this.setBodyClass();

        if (toggleEl) {
            this.bindClick(toggleEl);
        }
    }

    private saveScheme() {
        localStorage.setItem(this.localStorageKey, this.currentScheme);
    }

    private bindClick(toggleEl: HTMLElement) {
        toggleEl.addEventListener('click', () => {
            if (this.isDark()) {
                this.currentScheme = 'light';
            } else {
                this.currentScheme = 'dark';
            }

            this.setBodyClass();

            if (this.currentScheme === this.systemPreferScheme) {
                this.currentScheme = 'auto';
            }

            this.saveScheme();
        });
    }

    private isDark(): boolean {
        return this.currentScheme === 'dark' || (this.currentScheme === 'auto' && this.systemPreferScheme === 'dark');
    }

    private dispatchEvent(scheme: colorScheme) {
        const event = new CustomEvent('onColorSchemeChange', {
            detail: scheme
        });
        window.dispatchEvent(event);
    }

    private setBodyClass() {
        const scheme: colorScheme = this.isDark() ? 'dark' : 'light';
        document.documentElement.dataset.userColorScheme = scheme;
        this.dispatchEvent(scheme);
    }

    private getSavedScheme(): colorScheme {
        const savedScheme = localStorage.getItem(this.localStorageKey);
        if (savedScheme === 'light' || savedScheme === 'dark' || savedScheme === 'auto') {
            return savedScheme;
        }
        return 'auto';
    }

    private bindMatchMedia() {
        window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
            this.systemPreferScheme = e.matches ? 'dark' : 'light';
            this.setBodyClass();
        });
    }
}

export default ThemeColorScheme;
