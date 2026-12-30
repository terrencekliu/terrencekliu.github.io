const header = document.querySelector('header');
const nav = header.querySelector('nav');
const toggle = nav.querySelector('#menu-toggle');
const themeToggle = nav.querySelector('#theme-toggle');
const links = Array.from(nav.querySelectorAll('a'));
const sections = links.map(link => document.querySelector(link.hash));

function setButtonIcon(button, icon, label) {
    button.querySelector('use').setAttribute('href', '#lucide-' + icon);
    button.setAttribute('aria-label', label);
    button.title = label;
}

function updateThemeButton() {
    const dark = document.documentElement.dataset.theme === 'dark';
    setButtonIcon(themeToggle, dark ? 'sun' : 'moon', dark ? 'Switch to light mode' : 'Switch to dark mode');
}

updateThemeButton();
themeToggle.hidden = false;
systemDark.addEventListener('change', () => {
    if (themePreference) return;
    applyTheme();
    updateThemeButton();
});
themeToggle.addEventListener('click', () => {
    themePreference = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme();
    updateThemeButton();
    try {
        localStorage.setItem('resume-theme', themePreference);
    } catch {
        // The choice still applies to this page.
    }
});

function menuOpen() {
    return toggle.getAttribute('aria-expanded') === 'true';
}

function setMenuOpen(open) {
    if (open === menuOpen()) return;
    toggle.setAttribute('aria-expanded', String(open));
    setButtonIcon(toggle, open ? 'x' : 'menu', open ? 'Close menu' : 'Open menu');
}

toggle.hidden = false;
toggle.addEventListener('click', () => {
    setMenuOpen(!menuOpen());
});

function dismissOutside(event) {
    if (menuOpen() && !nav.contains(event.target)) setMenuOpen(false);
}

document.addEventListener('pointerdown', dismissOutside);
document.addEventListener('click', dismissOutside);
document.addEventListener('focusin', dismissOutside);
document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menuOpen()) {
        setMenuOpen(false);
        toggle.focus();
    }
});

for (const link of links) {
    link.addEventListener('click', () => {
        setMenuOpen(false);
        document.querySelector(link.hash).focus({ preventScroll: true });
    });
}

let activeLink;

function updateSection() {
    const top = header.offsetHeight + Math.min(140, window.innerHeight / 4);
    let index = sections.findLastIndex(section => section.getBoundingClientRect().top <= top);

    // Education and Contact can share the last scroll position on tall screens.
    if (window.scrollY > 0 && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1) {
        const education = document.querySelector('#education');
        index = location.hash === '#education' && education.getBoundingClientRect().top >= header.offsetHeight - 1
            ? sections.indexOf(education)
            : sections.length - 1;
    }

    const next = links[Math.max(0, index)];
    if (activeLink === next) return;
    activeLink?.removeAttribute('aria-current');
    next.setAttribute('aria-current', 'location');
    activeLink = next;
}

new ResizeObserver(() => {
    document.documentElement.style.setProperty('--header-height', header.offsetHeight + 'px');
    if (!toggle.offsetWidth) setMenuOpen(false);
    updateSection();
}).observe(header);

window.addEventListener('scroll', updateSection, { passive: true });
window.addEventListener('resize', updateSection);
window.addEventListener('hashchange', updateSection);
document.addEventListener('toggle', updateSection, true);
updateSection();

// The preview links still open the image directly without dialog support.
const viewer = document.querySelector('#viewer');
const viewport = viewer.querySelector('.viewer-image');
const zoom = viewer.querySelector('#zoom');
const image = new Image();
viewport.append(image);
let opener;

function setZoom(enabled) {
    viewport.classList.toggle('zoomed', enabled);
    setButtonIcon(zoom, enabled ? 'zoom-out' : 'zoom-in', enabled ? 'Zoom out' : 'Zoom in');
    viewport.scrollTo(0, 0);
}

if (viewer.showModal) {
    for (const link of document.querySelectorAll('.preview')) {
        link.setAttribute('aria-haspopup', 'dialog');
        link.addEventListener('click', event => {
            if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            opener = link;
            viewer.querySelector('h2').textContent = link.closest('article').querySelector('h3').textContent;
            image.alt = link.querySelector('img').alt;
            image.src = link.href;
            setZoom(false);
            viewer.showModal();
        });
    }
}

image.addEventListener('load', () => {
    image.style.setProperty('--image-width', image.naturalWidth + 'px');
});
zoom.addEventListener('click', () => setZoom(!viewport.classList.contains('zoomed')));
image.addEventListener('click', () => zoom.click());
viewer.querySelector('#close-viewer').addEventListener('click', () => viewer.close());
viewer.addEventListener('click', event => {
    if (event.target === viewer) viewer.close();
});
viewer.addEventListener('close', () => opener?.focus({ preventScroll: true }));
