<<<<<<< HEAD
const CACHE_NAME = 'pbvm-ulb-v45';
=======
/**
 * Service Worker
 * Provides offline caching for application shell, static assets, and third-party libraries.
 */

const CACHE_NAME = 'pbvm-ulb-v44';
>>>>>>> 0538b13 (refactor: clean up comments and improve code documentation across html, css, and js files)
const ASSETS_TO_CACHE = [
    './',
    './index.html',
    './manifest.json',
    // Stylesheets
    './src/components/css/style.css',
    './src/components/css/navbar.css',
    './src/components/css/noticeModal.css',
    './src/components/css/donationModal.css',
    './src/components/css/accordian.css',
    './src/components/css/ceremony.css',
    './src/components/css/events.css',
    './src/components/css/publication.css',
    './src/components/css/results.css',

    // Scripts
    './src/components/script/components.js',
    './src/components/script/install.js',
    './src/components/script/events.js',
    './src/components/script/publications.js',
    './src/components/script/data.js',
    './src/components/script/utils.js',
    './src/components/script/modal.js',
    './src/components/script/init.js',
    // External CDN assets
    'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css',
    'https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js'
];

// Cache core assets on install
self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => {
                console.log('[Service Worker] Caching app shell and content');
                return cache.addAll(ASSETS_TO_CACHE);
            })
    );
});

// Serve cached response if available, falling back to network
self.addEventListener('fetch', (event) => {
    event.respondWith(
        caches.match(event.request)
            .then((response) => {
                return response || fetch(event.request);
            })
    );
});

// Remove outdated caches on activation
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames.map((cache) => {
                    if (cache !== CACHE_NAME) {
                        console.log('[Service Worker] Clearing Old Cache');
                        return caches.delete(cache);
                    }
                })
            );
        })
    );
});