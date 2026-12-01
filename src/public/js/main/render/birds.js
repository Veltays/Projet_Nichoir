import { FormatCalendarDate } from "./calendar.js";

function SetBirdImage(image, path, name) {
    const placeholder = "../assets/image/TemplateBirdPic.png";
    image.alt = path ? name : "";
    image.addEventListener("error", () => {
        image.alt = "";
        image.src = placeholder;
    }, { once: true });
    image.src = path || placeholder;
}

export function RenderBirdList(list, birds, html) {
    if (birds.length === 0) {
        list.textContent = "Aucun oiseau enregistré.";
        return;
    }

    const template = document.createElement("template");
    template.innerHTML = html;
    list.replaceChildren();

    for (const bird of birds) {
        const card = template.content.firstElementChild.cloneNode(true);
        const link = card.querySelector("a");
        link.href = `../pages/bird.html?id=${encodeURIComponent(bird.idEspece)}`;
        link.setAttribute("aria-label", `Voir la fiche de ${bird.Nom_Commun}`);
        card.querySelector("h2").textContent = bird.Nom_Commun;
        SetBirdImage(card.querySelector("img"), bird.image_path, bird.Nom_Commun);
        list.append(card);
    }
}

function RenderBirdGallery(main, name, images) {
    const gallery = main.querySelector(".bird__images-list");
    gallery.replaceChildren();

    for (const path of images) {
        const picture = document.createElement("div");
        picture.className = "bird__summary-picture";
        const image = document.createElement("img");
        SetBirdImage(image, path, name);
        picture.append(image);
        gallery.append(picture);
    }
}

export function RenderBirdProfile(main, bird) {
    if (!bird) {
        main.querySelector(".bird__header-main-title").textContent = "Oiseau introuvable";
        return;
    }

    const name = bird.Nom_Commun;
    const captures = bird.captures;
    main.querySelector(".bird__summary-data h1").textContent = name;
    main.querySelector(".bird__visit-count p").textContent = captures.length;

    const latest = captures[0];
    if (!latest) return;

    SetBirdImage(main.querySelector(".bird__summary img"), latest.image_path, name);
    SetBirdImage(main.querySelector(".bird__visit-photo img"), latest.image_path, name);
    main.querySelector(".bird__visit-details h3").textContent = name;

    const dateOptions = { day: "numeric", month: "long", year: "numeric" };
    const [day, hour] = latest.date_capture.split(" ");
    main.querySelector(".bird__visit-date").textContent = `${FormatCalendarDate(day, dateOptions)} · ${hour}`;
    RenderBirdGallery(main, name, captures.map(capture => capture.image_path));

    const history = main.querySelector(".bird__visits-history tbody");
    history.replaceChildren();
    for (const capture of captures) {
        const [date, time] = capture.date_capture.split(" ");
        const row = history.insertRow();
        const image = document.createElement("img");
        SetBirdImage(image, capture.image_path, name);
        row.insertCell().append(image);
        row.insertCell().textContent = FormatCalendarDate(date, dateOptions);
        row.insertCell().textContent = time;
        row.insertCell().textContent = name;
    }
}

export function RenderBirdDetail(main, name, images = []) {
    for (const section of main.querySelectorAll(":scope > section:not(.bird__images)")) {
        section.remove();
    }
    main.querySelector(".bird__header-main-title").textContent = name;
    main.querySelector(".bird__images").hidden = images.length === 0;
    RenderBirdGallery(main, name, images);
}
