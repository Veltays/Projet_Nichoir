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

export function RenderBirdDetail(main, name, images = []) {
    for (const section of main.querySelectorAll(":scope > section:not(.bird__images)")) {
        section.remove();
    }
    main.querySelector(".bird__header-main-title").textContent = name;

    const gallery = main.querySelector(".bird__images-list");
    gallery.closest(".bird__images").hidden = images.length === 0;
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
