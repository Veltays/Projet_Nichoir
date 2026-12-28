import { RenderBirdMap } from "./bird-map.js";
import { FormatCalendarDate } from "./calendar.js";

const unavailable = "NA";
const dateOptions = { day: "numeric", month: "long", year: "numeric" };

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
        list.textContent = "No birds recorded yet.";
        return;
    }

    const template = document.createElement("template");
    template.innerHTML = html;
    list.replaceChildren();

    for (const bird of birds) {
        const card = template.content.firstElementChild.cloneNode(true);
        const link = card.querySelector("a");
        link.href = `../pages/bird.html?id=${encodeURIComponent(bird.idEspece)}`;
        const name = bird.commonName || unavailable;
        link.setAttribute("aria-label", `View bird profile for ${bird.commonName || bird.scientificName || unavailable}`);
        card.querySelector("h2").textContent = name;
        card.querySelector("p").textContent = bird.scientificName || unavailable;
        const [date, time] = bird.date_capture?.split(" ") || [];
        card.querySelector("time").textContent = date ? `${FormatCalendarDate(date, dateOptions)} · ${time}` : unavailable;
        card.querySelector("[data-confidence]").textContent = bird.confiance_detection == null ? unavailable : `${bird.confiance_detection}%`;
        card.querySelector("[data-battery]").textContent = bird.niveau_batterie == null ? unavailable : `${bird.niveau_batterie}%`;
        SetBirdImage(card.querySelector("img"), bird.image_path, name);
        list.append(card);
    }
}

function RenderBirdGallery(main, name, photos) {
    const gallery = main.querySelector(".bird__images-list");
    main.querySelector(".bird__images small").textContent = photos.length ? `${photos.length} photo${photos.length === 1 ? "" : "s"}` : "";
    gallery.replaceChildren();
    if (!photos.length) gallery.textContent = unavailable;

    for (const photo of photos) {
        const picture = document.createElement("div");
        picture.className = "bird__summary-picture";
        RenderPhoto(picture, photo, name);
        gallery.append(picture);
    }
}

function RenderPhoto(container, photo, name) {
    if (!photo?.url) {
        container.textContent = unavailable;
        return;
    }
    const image = document.createElement("img");
    image.alt = name;
    image.src = photo.url;
    image.onerror = () => container.textContent = unavailable;
    container.replaceChildren(image);
    if (!photo.credit) return;
    const credit = document.createElement("a");
    credit.href = photo.source;
    credit.textContent = photo.credit;
    container.append(credit);
}

function RenderSpecies(main, bird) {
    const { commonName, scientificName, description, family, genus, order, wikipedia, traits = {}, photos = [] } = bird.profile;
    const name = commonName || unavailable;
    main.querySelector(".bird__summary-data h1").textContent = name;
    main.querySelector(".bird__summary-data h3").textContent = scientificName || unavailable;
    main.querySelector(".bird__summary-data h4").textContent = [order, family].filter(Boolean).join(" · ") || unavailable;
    const summary = main.querySelector("#description");
    summary.textContent = description || unavailable;
    const toggle = main.querySelector(".bird__summary-data button");
    toggle.hidden = summary.scrollHeight <= summary.clientHeight;
    if (toggle.hidden) summary.classList.remove("collapsed");
    toggle.onclick = () => {
        const collapsed = summary.classList.toggle("collapsed");
        toggle.textContent = collapsed ? "Read more" : "Show less";
        toggle.setAttribute("aria-expanded", String(!collapsed));
    };
    for (const [source, url] of Object.entries({ traits: traits.source, wiki: wikipedia })) {
        if (!url?.startsWith("https://")) continue;
        const link = main.querySelector(`[data-source="${source}"]`);
        link.href = url;
        link.hidden = false;
    }

    const fields = { ...traits, family, genus, scientificName };
    for (const element of main.querySelectorAll("[data-field]")) {
        const key = element.dataset.field;
        const value = fields[key];
        const unit = { length: "cm", weight: "g" }[key];
        element.textContent = unit && Number.isFinite(value)
            ? `${value.toLocaleString("en-GB", { maximumFractionDigits: 2 })} ${unit}`
            : value || unavailable;
    }

    RenderPhoto(main.querySelector(".bird__summary-picture"), photos[0], name);
    RenderBirdGallery(main, name, photos);
}

export function RenderBirdProfile(main, bird) {
    main.removeAttribute("aria-busy");
    if (!bird) {
        for (const section of main.querySelectorAll("section, footer, .bird__header p")) section.remove();
        main.querySelector(".bird__header-main-title").textContent = unavailable;
        return;
    }

    main.querySelector(".bird__header-main-title").textContent = "Bird profile";
    RenderSpecies(main, bird);
    RenderBirdMap(main, bird);

    const name = bird.profile.commonName || unavailable;
    const captures = bird.captures;
    main.querySelector(".bird__visit-count p").textContent = captures.length;

    const plural = captures.length === 1 ? "" : "s";
    main.querySelector(".bird__visits-history small").textContent = `${captures.length} visit${plural}`;
    main.querySelector(".bird__visit-count p:nth-child(2)").textContent = `detection${plural} of this species`;
    const latest = captures[0];
    if (!latest) {
        main.querySelector(".bird__visit-photo").textContent = unavailable;
        return;
    }

    SetBirdImage(main.querySelector(".bird__visit-photo img"), latest.image_path, name);
    main.querySelector(".bird__visit-details h3").textContent = name;

    main.querySelector("[data-confidence]").textContent = latest.confiance_detection == null
        ? unavailable : `Identification confidence · ${latest.confiance_detection}%`;
    const first = captures.at(-1).date_capture.split(" ")[0];
    main.querySelector(".bird__visit-count small").textContent = `Since ${FormatCalendarDate(first, dateOptions)}`;
    const [day, hour] = latest.date_capture.split(" ");
    main.querySelector(".bird__visit-date").textContent = `${FormatCalendarDate(day, dateOptions)} · ${hour}`;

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
    main.removeAttribute("aria-busy");
    for (const section of main.querySelectorAll(":scope > section:not(.bird__images), .bird__sources, .bird__header p")) {
        section.remove();
    }
    main.querySelector(".bird__header-main-title").textContent = name;
    main.querySelector(".bird__images").hidden = images.length === 0;
    RenderBirdGallery(main, name, images.map(url => ({ url })));
}
