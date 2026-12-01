export function EnableGalleryWheelScroll() {
    const gallery = document.querySelector(".bird__images-list");
    if (!gallery) return;

    gallery.addEventListener("wheel", event => {
        event.preventDefault();
        gallery.scrollLeft += event.deltaY;
    }, { passive: false });
}
