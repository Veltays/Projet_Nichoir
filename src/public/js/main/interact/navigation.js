async function LoadPage(url) {
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error("Page introuvable");
    }

    return new DOMParser().parseFromString(await response.text(), "text/html");
}

export function EnableNavigation(InitPage) {
    let lastNavigation = 0;

    async function Navigate(url, addToHistory = true) {
        const navigation = ++lastNavigation;
        try {
            const page = await LoadPage(url);
            if (navigation !== lastNavigation) return;

            const css = page.querySelector("[data-page-style]").getAttribute("href");
            document.querySelector("[data-page-style]").href = new URL(css, url);
            document.querySelector("main").replaceWith(page.querySelector("main"));
            document.body.className = page.body.className;
            document.documentElement.lang = page.documentElement.lang;
            document.title = page.title;

            if (addToHistory) {
                history.pushState(null, "", url);
            }
            InitPage();
        } catch (error) {
            if (navigation === lastNavigation) location.assign(url);
        }
    }

    document.addEventListener("click", event => {
        if (event.defaultPrevented || event.button !== 0) return;
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;

        const link = event.target.closest("a[data-navigation]");
        if (!link) return;

        event.preventDefault();
        Navigate(link.href);
    });

    window.addEventListener("popstate", () => Navigate(location.href, false));
}

export function UpdateActiveNavigation() {
    const page = location.pathname;
    const fromCalendar = page.endsWith("/bird.html") && new URLSearchParams(location.search).has("date");
    const activePage = fromCalendar || page.endsWith("/calendar.html") ? "calendar.html" : "image.html";

    for (const link of document.querySelectorAll(".navbar a[data-navigation]")) {
        const active = new URL(link.href).pathname.endsWith("/" + activePage);
        link.closest(".navbar__choice").classList.toggle("navbar__active-choice", active);
    }
}
