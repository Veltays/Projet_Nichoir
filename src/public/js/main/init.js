import { GetAllBirds, GetBirdById, GetCaptures } from "./api/api.js";
import { InitDashboard } from "./interact/dashboard.js";
import { EnableGalleryWheelScroll } from "./interact/gallery.js";
import { EnableNavigation, UpdateActiveNavigation } from "./interact/navigation.js";
import { RenderBirdDetail, RenderBirdList, RenderBirdProfile } from "./render/birds.js";
import { FormatCalendarDate, RenderCalendar } from "./render/calendar.js";
import { InjectAside, LoadFragment } from "./render/fragments.js";

async function LoadBirdList(list) {
    list.textContent = "Loading birds…";
    try {
        const birds = await GetAllBirds();
        const card = await LoadFragment("bird_card");
        RenderBirdList(list, birds, card);
    } catch (error) {
        list.textContent = "Unable to load birds.";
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
        status.textContent = "Unable to load the calendar.";
        console.error(error);
    }
}

async function LoadBirdDay(detail, date, demo) {
    const back = detail.querySelector(".bird_header-title-return__link");
    const demoQuery = demo ? "&demo=1" : "";
    back.href = `calendar.html?date=${encodeURIComponent(date)}${demoQuery}`;
    back.textContent = "‹ Back to calendar";
    back.setAttribute("aria-label", "Back to calendar");

    RenderBirdDetail(detail, "Loading photos…");
    try {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error("Invalid capture date");
        const captures = await GetCaptures(date, demo);
        const day = FormatCalendarDate(date, { day: "numeric", month: "long", year: "numeric" });
        const title = captures.length ? `Photos from ${day}` : `No photos on ${day}`;
        RenderBirdDetail(detail, title, captures.map(capture => capture.image_path));
    } catch (error) {
        RenderBirdDetail(detail, error.message);
    }
}

async function LoadBirdProfile(detail, id) {
    try {
        const bird = id ? await GetBirdById(id) : null;
        if (detail.isConnected) RenderBirdProfile(detail, bird);
    } catch (error) {
        console.error(error);
        RenderBirdProfile(detail, null);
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

    LoadBirdProfile(detail, search.get("id"));
}

EnableNavigation(InitPage);
InjectAside().then(UpdateActiveNavigation).catch(console.error);
InitPage();
