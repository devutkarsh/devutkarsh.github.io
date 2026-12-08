import ThemeColorScheme from 'ts/colorScheme';
import { renderCopyButton } from 'ts/copyButton';
import { renderFootnotes } from 'ts/footnotes';

let enableFootnotes = false;
if (document.currentScript) {
    enableFootnotes = document.currentScript.dataset.enableFootnotes === 'true';
}

const initMobileMenu = () => {
    const toggle = document.getElementById('nav-toggle');
    const links = document.getElementById('nav-links');
    if (!toggle || !links) return;

    toggle.addEventListener('click', () => {
        const isOpen = links.classList.toggle('is-open');
        toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        toggle.textContent = isOpen ? 'CLOSE' : 'MENU';
    });

    links.querySelectorAll('a').forEach((anchor) => {
        anchor.addEventListener('click', () => {
            links.classList.remove('is-open');
            toggle.setAttribute('aria-expanded', 'false');
            toggle.textContent = 'MENU';
        });
    });
};

const init = () => {
    new ThemeColorScheme(document.getElementById('dark-mode-button'));
    initMobileMenu();
    if (enableFootnotes) {
        renderFootnotes();
    }
    renderCopyButton();
};

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
