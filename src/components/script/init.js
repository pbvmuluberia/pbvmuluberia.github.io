/**
 * init.js
 * Bootstraps the application: injects shared components, applies theme and
 * language, pre-caches publication data, and sets up global event listeners.
 */

"use strict";

// Applies the saved theme early to prevent flash of unstyled content (FOUC).
// Note: the inline script in each HTML file also does this for the very first paint.
function init() {
    const savedTheme = localStorage.getItem('theme') || 'system';
    if (savedTheme === 'system') {
        document.documentElement.removeAttribute('data-theme');
    } else {
        document.documentElement.setAttribute('data-theme', savedTheme);
    }
}

init();

// Synchronizes theme and language changes made in other browser tabs
window.addEventListener('storage', (e) => {
    if (e.key === 'theme') {
        const newTheme = e.newValue || 'system';
        if (e.newValue === 'system') document.documentElement.removeAttribute('data-theme');
        else document.documentElement.setAttribute('data-theme', newTheme);
    }
    // Sync the radio button UI in the background tab
    const radio = document.getElementById(newTheme);
    if (radio) radio.checked = true;

    if (e.key === 'language') {
        window.switchVisuals(e.newValue);
    }
});


async function loadDataAndInit() {
    // Guard against double initialization
    if (window.isInitialized) return;
    window.isInitialized = true;

    const pageId = document.body.id || 'home';

    // Step 1: Inject the navbar
    const navbarContainer = document.getElementById('navbar-placeholder');
    if (navbarContainer && typeof ComponentGenerator !== 'undefined' && typeof ComponentGenerator.getNavbar === 'function') {
        navbarContainer.innerHTML = ComponentGenerator.getNavbar(pageId);
    }

    // Step 2: Inject the donation modal
    const donationContainer = document.getElementById('donation-modal-placeholder');
    if (donationContainer && typeof ComponentGenerator !== 'undefined' && typeof ComponentGenerator.getDonationModal === 'function') {
        donationContainer.innerHTML = ComponentGenerator.getDonationModal();
    }

    // Step 3: Inject the notice modal
    const noticeContainer = document.getElementById('notice-modal-placeholder');
    if (noticeContainer && typeof ComponentGenerator !== 'undefined' && typeof ComponentGenerator.getNoticeModal === 'function') {
        noticeContainer.innerHTML = ComponentGenerator.getNoticeModal();
    }

    // Step 4a: Inject the theme toggle
    const themeContainer = document.getElementById('theme-placeholder');
    if (themeContainer && typeof ComponentGenerator !== 'undefined' && typeof ComponentGenerator.getThemeToggle === 'function') {
        themeContainer.innerHTML = ComponentGenerator.getThemeToggle();
    }

    // Step 4b: Inject the school dropdown list (aviksha pages)
    const schoolContainer = document.getElementById('schoolList');

    if (schoolContainer && typeof ComponentGenerator !== 'undefined' && typeof ComponentGenerator.getSchoolList === 'function') {
        schoolContainer.innerHTML = ComponentGenerator.getSchoolList();
        console.log(schoolContainer)
    }

    const savedTheme = localStorage.getItem('theme') || 'system';
    const activeThemeRadio = document.getElementById(savedTheme);
    if (activeThemeRadio) {
        activeThemeRadio.checked = true;
    }

    // Step 5: Inject the hero/banner section
    const heroContainer = document.getElementById('hero-placeholder');
    if (heroContainer && typeof ComponentGenerator !== 'undefined' && typeof ComponentGenerator.getHero === 'function') {

        const activeId = pageId || 'home';
        const titleKey = `carousel_${activeId}_name`;
        const descKey = `carousel_${activeId}_des`;
        const btnKey = `carousel_${activeId}_btn`;
        const bgImage = `../../background/${activeId}.jpeg`;

        heroContainer.innerHTML = ComponentGenerator.getHero(titleKey, descKey, btnKey, bgImage);
    }

    // Step 6: Apply language and translations immediately, before any network calls,
    // so the correct language is visible as soon as components are mounted.
    window.switchVisuals(window.savedLang);

    // Step 7: Load publication data for the current language.
    if (pageId === 'publications') {
        // Publications page renders content eagerly — await the network response.
        await window.generatePublicationsContent(window.savedLang);
    } else if (!window.bookData || Object.keys(window.bookData).length === 0) {
        // Other pages pre-cache the primary language data in the background.
        try {
            const url = (window.savedLang === 'bn') ? window.JSON_URL_BN : window.JSON_URL_EN;
            window.bookData[window.savedLang] = await fetch(url).then(response => response.json());
        } catch (e) { console.error("Failed to load primary data on non-publications page:", e); }
    }

    // Step 8: Initialize carousel dot indicators on the publications page.
    if (document.body.id === 'publications' && document.querySelector('.book-covers-container')) {
        window.setupGalleryDots('book-covers-carousel-1');
    }
    window.switchVisuals(window.savedLang);

    // Step 9: Pre-fetch the alternate language data for fast language switching.
    try {
        const url = (window.savedLang === 'bn') ? window.JSON_URL_EN : window.JSON_URL_BN;
        window.bookData[(window.savedLang === 'bn' ? 'en' : 'bn')] = await fetch(url).then(response => response.json());
    } catch (e) {
        console.error("Failed to load secondary language data:", e);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    // Show/hide the scroll-to-top button and install button based on scroll position
    window.addEventListener('scroll', () => {
        const scrollToTopBtn = document.getElementById('scrollToTopBtn');
        const installBtn = document.getElementById('installBtn');
        const shouldShowScrollTop = window.scrollY > 300;
        const dontShowInstallBtn = window.scrollY > 100;

        if (scrollToTopBtn) {
            scrollToTopBtn.classList.toggle('show', shouldShowScrollTop);
        }

        // Hide the install button when the user starts scrolling
        if (installBtn) {
            installBtn.classList.toggle('hide-on-scroll', dontShowInstallBtn);
        }
    });

    loadDataAndInit();

    // Show the notice popup with a slight delay so components are ready
    setTimeout(() => {
        window.showNoticePopup();
    }, 500);

    window.showNoticePopup();

    // Close the mobile menu on any outside click
    document.addEventListener('click', (event) => {
        const navLinks = document.getElementById('navLinks');
        const hamburgerBtn = document.getElementById('hamburgerBtn');

        const isOpen = navLinks && navLinks.classList.contains('open');

        const isClickInsideMenu = navLinks && navLinks.contains(event.target);
        const isClickOnButton = hamburgerBtn && hamburgerBtn.contains(event.target);

        if (isOpen && !isClickInsideMenu && !isClickOnButton) {
            window.toggleMenu(false);
        }
    });
});

// Attach to window for external/inline access
window.loadDataAndInit = loadDataAndInit;
