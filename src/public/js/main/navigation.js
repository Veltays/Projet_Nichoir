// Les liens data-navigation remplacent le contenu sans recharger l'aside.
// Chargement de la page et de sa feuille de style.
async function LoadPage(url) {
    const response = await fetch(url);
    if (!response.ok) 
        throw new Error('Page introuvable');

    const html = await response.text();
    return new DOMParser().parseFromString(html, 'text/html');
}

// Chargement de la feuille de style de la page.
async function LoadStylesheet(page) {
    const stylesheet = page.querySelector('[data-page-style]').cloneNode();
    stylesheet.media = 'not all';

    await new Promise((resolve, reject) => {
        stylesheet.onload = resolve;
        stylesheet.onerror = reject;
        document.head.append(stylesheet);
    });
    return stylesheet;
}


// Affichage de la page et de sa feuille de style.
function DisplayPage(page, stylesheet) {
    document.querySelector('[data-page-style]').remove();
    stylesheet.media = 'all';
    document.querySelector('main').replaceWith(page.querySelector('main'));
    document.body.className = page.body.className;
    document.title = page.title;
    InitPage();
}


// Changer de page sans recharger l'aside.
async function Navigate(url, pushHistory = true) {
    try {
        const page = await LoadPage(url);
        const stylesheet = await LoadStylesheet(page);

        DisplayPage(page, stylesheet);
        if (pushHistory) history.pushState(null, '', url);
    } catch (error) {
        location.assign(url);
    }
}

function HandleNavigationClick(event) {
    const link = event.target.closest('a[data-navigation]');
    if (!link) return;

    event.preventDefault();
    Navigate(link.href);
}

document.addEventListener('click', HandleNavigationClick);
window.addEventListener('popstate', () => Navigate(location.href, false));
