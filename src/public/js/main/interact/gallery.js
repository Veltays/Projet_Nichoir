export function EnableGalleryWheelScroll() {
    const gallery = document.querySelector(".bird__images-list");
    if (!gallery) return;

    gallery.addEventListener("wheel", event => {
        if (event.deltaX || !event.deltaY) return;
        if (event.deltaY < 0 && gallery.scrollLeft <= 0) return;
        if (event.deltaY > 0 && gallery.scrollLeft + gallery.clientWidth >= gallery.scrollWidth - 1) return;
        event.preventDefault();
        gallery.scrollLeft += event.deltaY;
    }, { passive: false });
}
