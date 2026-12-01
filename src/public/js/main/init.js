import { GetAllBirds, GetBirdById } from "./api/api.js";
import { EnableGalleryWheelScroll } from "./interact/gallery.js";
import { EnableNavigation } from "./interact/navigation.js";
import { RenderBirdDetail, RenderBirdList } from "./render/birds.js";
import { InjectAside, LoadFragment } from "./render/fragments.js";

async function LoadBirdList(list) {
    list.textContent = "Chargement des oiseaux...";
    try {
        const birds = await GetAllBirds();
        const card = await LoadFragment("bird_card");
        RenderBirdList(list, birds, card);
    } catch (error) {
        list.textContent = "Impossible de charger les oiseaux.";
        console.error(error);
    }
}

async function LoadBirdDetail(detail, id) {
    RenderBirdDetail(detail, "Chargement de la fiche...");
    try {
        const bird = await GetBirdById(id);
        RenderBirdDetail(detail, bird.Nom_Commun, bird.images);
    } catch (error) {
        RenderBirdDetail(detail, error.message);
    }
}

function InitPage() {
    EnableGalleryWheelScroll();

    const list = document.querySelector(".main-section__liste-of-bird");
    if (list) {
        LoadBirdList(list);
    }

    const detail = document.querySelector(".bird__main-container");
    const id = new URLSearchParams(location.search).get("id");
    if (detail && id) {
        LoadBirdDetail(detail, id);
    }
}

EnableNavigation(InitPage);
InjectAside().catch(console.error);
InitPage();
