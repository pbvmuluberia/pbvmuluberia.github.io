/**
 * install.js
 * Handles the Progressive Web App (PWA) install prompt lifecycle:
 * showing the install button, triggering the native prompt, and
 * hiding the button once the app is installed.
 */

document.addEventListener('DOMContentLoaded', () => {
    let deferredPrompt;
    const installBtn = document.getElementById('installBtn');

    // Intercept the browser's install prompt so we can trigger it from our own button
    window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        deferredPrompt = e;
        if (installBtn) {
            installBtn.style.display = 'flex'; // flex keeps the icon aligned
        }
    });

    // Show the native install prompt when the user clicks our button
    if (installBtn) {
        installBtn.addEventListener('click', async () => {
            if (deferredPrompt) {
                deferredPrompt.prompt();
                const { outcome } = await deferredPrompt.userChoice;
                console.log(`User response to the install prompt: ${outcome}`);

                // The prompt can only be used once — discard it and hide the button
                deferredPrompt = null;
                installBtn.style.display = 'none';
            }
        });
    }

    // Hide the button if the app was already installed (e.g., via the browser UI)
    window.addEventListener('appinstalled', () => {
        if (installBtn) {
            installBtn.style.display = 'none';
        }
        console.log('PWA was installed');
    });
});
