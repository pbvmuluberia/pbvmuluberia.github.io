/**
 * rank.js
 * Handles the student rank image lightbox modal using the View Transitions API,
 * with fallback for browsers without View Transition support.
 */

const modal = document.getElementById('modal');
const modalImage = document.getElementById('modalImage');
let currentActiveThumbnail = null;

// Delegate clicks on any student thumbnail inside .student-entry
document.addEventListener('click', (e) => {
    if (e.target.tagName === 'IMG' && e.target.closest('.student-entry')) {
        const clickedImg = e.target;

        // Fallback for browsers without View Transitions API
        if (!document.startViewTransition) {
            modalImage.src = clickedImg.src;
            menu.classList.add('nav-hidden');
            modal.showModal();
            return;
        }

        // Assign transition name to clicked thumbnail before capturing old state
        clickedImg.classList.add('expanding-image');
        currentActiveThumbnail = clickedImg;

        document.startViewTransition(() => {
            modalImage.src = clickedImg.src;

            // Transfer transition name to modal image and open dialog
            clickedImg.classList.remove('expanding-image');
            modalImage.classList.add('expanding-image');
            menu.classList.add('nav-hidden');
            modal.showModal();
        });
    }
});

/** Closes the student image modal, animating back to the source thumbnail. */
function hideImgModal() {
    if (!modal.open) return;

    // Fallback for browsers without View Transitions API
    if (!document.startViewTransition) {
        modal.close();
        modalImage.src = "";
        menu.classList.remove('nav-hidden');
        return;
    }
    document.documentElement.classList.add('modal-is-closing');

    document.startViewTransition(() => {
        // Close dialog and restore transition name on source thumbnail
        modal.close();
        if (currentActiveThumbnail) {
            currentActiveThumbnail.classList.add('expanding-image');
        }
    }).finished.then(() => {
        if (currentActiveThumbnail) {
            currentActiveThumbnail.classList.remove('expanding-image');
            currentActiveThumbnail = null;
        }
        modalImage.src = "";
        document.documentElement.classList.remove('modal-is-closing');
        menu.classList.remove('nav-hidden');
    });
}

modal.addEventListener('click', hideImgModal);

// Intercept Escape key so the close animation uses View Transitions
modal.addEventListener('cancel', (e) => {
    e.preventDefault();
    hideImgModal();
});