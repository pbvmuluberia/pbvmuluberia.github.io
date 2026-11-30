/**
 * theme-pwa.js
 * Initializes saved theme/language state, dynamically updates PWA theme
 * meta tags and manifest colors, and registers the service worker.
 */

const THEME_COLORS = {
    light: {
        background: "#f9e9d2",
        theme: "#bf530c"
    },
    dark: {
        background: "#262626",
        theme: "#b8ba26"
    }
};

/**
 * Updates browser theme meta tags and regenerates the dynamic web app manifest
 * to match the active theme mode.
 * @param {'light'|'dark'} mode
 */
window.updatePwaTheme = async function(mode) {
    const colors = THEME_COLORS[mode] || THEME_COLORS.light;

    // Update browser UI meta tags
    const themeMeta = document.getElementById('meta-theme-color');
    const statusMeta = document.getElementById('meta-apple-status-bar');

    if (themeMeta) themeMeta.setAttribute('content', colors.theme);
    if (statusMeta) statusMeta.setAttribute('content', colors.theme);

    // Regenerate manifest blob with updated splash screen and theme colors
    const manifestElement = document.getElementById('app-manifest');
    if (manifestElement) {
        try {
            const response = await fetch('./manifest.json');
            const manifest = await response.json();

            manifest.background_color = colors.background;
            manifest.theme_color = colors.theme;

            const stringManifest = JSON.stringify(manifest);
            const blob = new Blob([stringManifest], {type: 'application/json'});
            const manifestURL = URL.createObjectURL(blob);

            manifestElement.setAttribute('href', manifestURL);
        } catch (error) {
            console.log('Could not update dynamic manifest:', error);
        }
    }
};

/** Restores saved theme and language preferences on initial script load. */
function initThemeAndPwa() {
    const savedTheme = localStorage.getItem('theme') || 'light';

    if (savedTheme === 'dark') {
        document.documentElement.classList.add('dark-theme');
    }

    window.updatePwaTheme(savedTheme);
    window.savedLang = localStorage.getItem('language') || 'bn';
}

initThemeAndPwa();

// Register the PWA service worker
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js')
            .then(registration => console.log('SW Registered:', registration.scope))
            .catch(err => console.log('SW Failed:', err));
    });
}
