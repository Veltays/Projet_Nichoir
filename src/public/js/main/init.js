import { GetAllBirds, GetCaptures } from "./api/api.js";
import { BirdDemo } from "./data/bird-demo.js";
import { InitDashboard } from "./interact/dashboard.js";
import { EnableGalleryWheelScroll } from "./interact/gallery.js";
import { EnableNavigation, UpdateActiveNavigation } from "./interact/navigation.js";
import { RenderBirdDetail, RenderBirdList, RenderBirdProfile } from "./render/birds.js";
import { FormatCalendarDate, RenderCalendar } from "./render/calendar.js";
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

async function LoadCalendar(calendar, date, demo) {
    const status = calendar.querySelector("[data-calendar-status]");
    const selected = date || (demo ? "2026-06-15" : "");
    try {
        const captures = await GetCaptures(selected.slice(0, 7), demo);
        RenderCalendar(calendar, captures, selected, demo);
        status.hidden = true;
    } catch (error) {
        status.textContent = "Impossible de charger le calendrier.";
        console.error(error);
    }
}

async function LoadBirdDay(detail, date, demo) {
    const back = detail.querySelector(".bird_header-title-return__link");
    const demoQuery = demo ? "&demo=1" : "";
    back.href = `calendar.html?date=${encodeURIComponent(date)}${demoQuery}`;
    back.textContent = "‹ Retour au calendrier";
    back.setAttribute("aria-label", "Retour au calendrier");

    RenderBirdDetail(detail, "Chargement des photos…");
    try {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error("Date de capture invalide");
        const captures = await GetCaptures(date, demo);
        const day = FormatCalendarDate(date, { day: "numeric", month: "long", year: "numeric" });
        const title = captures.length ? `Photos du ${day}` : `Aucune photo le ${day}`;
        RenderBirdDetail(detail, title, captures.map(capture => capture.image_path));
    } catch (error) {
        RenderBirdDetail(detail, error.message);
    }
}

function InitPage() {
    EnableGalleryWheelScroll();
    UpdateActiveNavigation();

    const dashboard = document.querySelector(".dashboard");
    if (dashboard) {
        InitDashboard(dashboard);
        return;
    }

    const search = new URLSearchParams(location.search);
    const date = search.get("date") || "";
    const demo = search.get("demo") === "1";

    const calendar = document.querySelector(".calendar");
    if (calendar) {
        LoadCalendar(calendar, date, demo);
        return;
    }

    const list = document.querySelector(".main-section__liste-of-bird");
    if (list) {
        LoadBirdList(list);
        return;
    }

    const detail = document.querySelector(".bird__main-container");
    if (!detail) return;

    if (date) {
        LoadBirdDay(detail, date, demo);
        return;
    }

    const id = search.get("id");
    if (id) {
        const bird = BirdDemo.find(bird => String(bird.idEspece) === id);
        RenderBirdProfile(detail, bird);
    }
}

EnableNavigation(InitPage);
InjectAside().then(UpdateActiveNavigation).catch(console.error);
InitPage();
