/**
 * utils.js
 * Shared UI utilities: i18n translation application, theme switching,
 * smooth scrolling, carousel mouse-wheel & dot indicators, and color hashing.
 */

"use strict";

/** Returns the active language code ('en' or 'bn'), defaulting to 'bn'. */
function getLang() {
    return localStorage.getItem('language') || 'bn';
}

function applyTranslations() {
    const lang = getLang();
    const langDict = window.translations[lang] || window.translations['bn'];

    // Translate elements with data-translate-key attributes
    document.querySelectorAll('[data-translate-key]').forEach(element => {
        const key = element.getAttribute('data-translate-key');
        if (langDict[key]) {
            if (element.tagName === 'INPUT' && element.hasAttribute('placeholder')) {
                element.setAttribute('placeholder', langDict[key]);
            } else if (element.classList.contains('deep-link-btn')) {
                const icon = element.querySelector('i');
                element.innerHTML = '';
                if (icon) element.appendChild(icon.cloneNode(true));
                element.appendChild(document.createTextNode(' ' + langDict[key]));
            } else {
                element.textContent = langDict[key];
            }
        }
    });

    // Toggle visibility of static .lang-content blocks
    document.querySelectorAll('.lang-content').forEach(el => el.classList.remove('active'));
    document.querySelectorAll(`.lang-content.${lang}`).forEach(el => el.classList.add('active'));
}

function showSubscriptionMessage(messageKey) {
    const messageBox = document.getElementById('messageBox');
    const messageElement = document.getElementById('message');
    if (messageBox && messageElement && window.translations) {
        const lang = getLang();
        const text = window.translations[lang]?.[messageKey] ||
            window.translations['bn']?.[messageKey];

        if (text) {
            messageElement.textContent = text;
            messageBox.classList.add('show');

            // Auto-hide the message after 4 seconds
            setTimeout(() => {
                messageBox.classList.remove('show');
            }, 4000);
        } else {
            console.error("Translation missing for key:", messageKey);
        }
    }
}

function stringToHslColor(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }

    const h = hash % 360;
    // Keep saturation and lightness high for good visibility in Gruvbox dark theme
    return `hsl(${h}, 70%, 75%)`;
}

// Scroll to a target section if ?scroll=<id> is present in the URL
window.addEventListener("DOMContentLoaded", () => {
    const urlParams = new URLSearchParams(window.location.search);
    const scrollTarget = urlParams.get('scroll');

    if (scrollTarget) {
        const targetElement = document.getElementById(scrollTarget);

        if (targetElement) {
            // Slight delay ensures CSS layout is painted before scrolling
            setTimeout(() => {
                targetElement.scrollIntoView({ behavior: "smooth", block: "start" });
            }, 100);
        }
    }
});

function scrollToContent(id) {
    const targetId = id || 'main-content';
    const element = document.getElementById(targetId);
    if (element) {
        let currentLangContainer = element.closest('.lang-content');
        // If the target lives inside an inactive language block, switch language first
        if (currentLangContainer && !currentLangContainer.classList.contains('active')) {
            const lang = currentLangContainer.classList.contains('en') ? 'en' : 'bn';
            setLang(lang);
            setTimeout(() => {
                element.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 300);
        } else {
            element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }
    const navLinks = document.getElementById('navLinks');
    if (navLinks && navLinks.classList.contains('open')) {
        toggleMenu();
    }
}

function scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function toggleMenu() {
    const navLinks = document.getElementById('navLinks');
    const hamburgerBtn = document.getElementById('hamburgerBtn');

    if (navLinks && hamburgerBtn) {
        navLinks.classList.toggle('open');
        hamburgerBtn.classList.toggle('active');
    }
}

function toggleTheme(theme) {
    const savedTheme = localStorage.getItem('theme');

    const updateDOM = () => {
        localStorage.setItem('theme', theme);

        if (theme === 'system') {
            document.documentElement.removeAttribute('data-theme');
        } else {
            document.documentElement.setAttribute('data-theme', theme);
        }

        const radio = document.getElementById(theme);
        if (radio) radio.checked = true;

        const menuToggle = document.getElementById('menu-toggle');
        if (menuToggle) menuToggle.checked = false;
    };

    if (!document.startViewTransition) {
        updateDOM();
        return;
    }

    document.startViewTransition(() => updateDOM());

    if (window.updatePwaTheme) {
        window.updatePwaTheme(theme);
    }
}

/** Converts vertical mouse-wheel scrolling into horizontal scrolling on carousels. */
function enableMouseWheelScroll(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.addEventListener("wheel", (evt) => {
        if (container.scrollWidth > container.clientWidth) {
            evt.preventDefault();
            container.scrollLeft += evt.deltaY;
        }
    }, { passive: false });
}

/** Generates and syncs pagination dot indicators for a horizontally scrollable gallery. */
function setupGalleryDots(containerId, dotsContainerId) {
    const container = document.getElementById(containerId);
    const dotsContainer = document.getElementById(dotsContainerId);

    if (!container || !dotsContainer) return;

    const items = container.querySelectorAll('.scroll-item');
    if (items.length === 0) return;

    dotsContainer.innerHTML = '';
    items.forEach((item, index) => {
        const dot = document.createElement('span');
        dot.classList.add('dot');
        dot.dataset.index = index;
        if (index === 0) dot.classList.add('active');

        dot.addEventListener('click', () => {
            const itemOffsetLeft = item.offsetLeft - (item.parentNode.offsetLeft || 0);

            container.scrollTo({
                left: itemOffsetLeft,
                behavior: 'smooth'
            });
        });
        dotsContainer.appendChild(dot);
    });

    const dots = dotsContainer.querySelectorAll('.dot');

    const updateDots = () => {
        const scrollLeft = container.scrollLeft;
        const containerWidth = container.clientWidth;
        const scrollWidth = container.scrollWidth;

        let activeIndex = 0;

        for (let i = 0; i < items.length; i++) {
            const item = items[i];
            const itemLeft = item.offsetLeft;
            const itemWidth = item.offsetWidth;

            // Activate dot once the item is scrolled past half its width
            if (scrollLeft >= itemLeft - itemWidth / 2) {
                activeIndex = i;
            }
        }

        // Ensure the last dot activates when scrolled to the end (5px tolerance)
        const maxScrollLeft = scrollWidth - containerWidth;
        if (scrollLeft >= maxScrollLeft - 5) {
            activeIndex = items.length - 1;
        }

        dots.forEach((dot, index) => {
            dot.classList.remove('active');
            if (index === activeIndex) {
                dot.classList.add('active');
            }
        });
    };

    // Throttle scroll listener with requestAnimationFrame
    let isThrottled = false;
    container.addEventListener('scroll', () => {
        if (!isThrottled) {
            window.requestAnimationFrame(() => {
                updateDots();
                isThrottled = false;
            });
            isThrottled = true;
        }
    });

    updateDots();
    window.addEventListener('resize', updateDots);
}


/** Updates the UI language visually without modifying localStorage. */
async function switchVisuals(lang) {
    document.documentElement.lang = lang;

    document.getElementById('langEn').classList.remove('active');
    document.getElementById('langBn').classList.remove('active');
    const langElement = document.getElementById('lang' + lang.charAt(0).toUpperCase() + lang.slice(1));
    if (langElement) langElement.classList.add('active');

    applyTranslations();

    if (document.body.id === 'publications') {
        await window.updatePublicationsContent(lang);
    }
}

/** Persists the selected language and updates the UI. */
async function setLang(lang) {
    localStorage.setItem('language', lang);
    await switchVisuals(lang);
}


window.getLang = getLang;
window.applyTranslations = applyTranslations;
window.showSubscriptionMessage = showSubscriptionMessage;
window.stringToHslColor = stringToHslColor;
window.scrollToContent = scrollToContent;
window.scrollToTop = scrollToTop;
window.toggleMenu = toggleMenu;
window.toggleTheme = toggleTheme;
window.enableMouseWheelScroll = enableMouseWheelScroll;
window.setupGalleryDots = setupGalleryDots;
window.switchVisuals = switchVisuals;
window.setLang = setLang;