export function FormatCalendarDate(date, options) {
    return new Date(date + "T00:00:00Z").toLocaleDateString("fr-BE", {
        ...options,
        timeZone: "UTC",
    });
}

function PhotoCount(count) {
    return count === 1 ? "1 photo" : `${count} photos`;
}

function RenderCalendarGrid(calendar, firstDay, dayCount, visits, selected) {
    const grid = calendar.querySelector(".calendar__grid");
    const template = calendar.querySelector("#calendar-day-template");
    const offset = (firstDay.getUTCDay() + 6) % 7;
    const cells = Math.ceil((offset + dayCount) / 7) * 7;
    const date = new Date(firstDay);
    date.setUTCDate(1 - offset);
    grid.replaceChildren();

    for (let index = 0; index < cells; index++) {
        const day = template.content.firstElementChild.cloneNode(true);
        const key = date.toISOString().slice(0, 10);
        day.querySelector(".calendar__day-number").textContent = date.getUTCDate();

        if (index < offset || index >= offset + dayCount) {
            day.classList.add("calendar__day--outside");
            day.disabled = true;
        } else {
            const photos = visits.get(key) || [];
            day.setAttribute("aria-label", `${FormatCalendarDate(key, { day: "numeric", month: "long" })}, ${PhotoCount(photos.length)}`);
            day.querySelector("small").textContent = photos.length ? PhotoCount(photos.length) : "—";
            day.classList.toggle("calendar__day--selected", key === selected);
            day.setAttribute("aria-pressed", String(key === selected));
            day.addEventListener("click", () => {
                const active = grid.querySelector(".calendar__day--selected");
                if (active) {
                    active.classList.remove("calendar__day--selected");
                    active.setAttribute("aria-pressed", "false");
                }
                day.classList.add("calendar__day--selected");
                day.setAttribute("aria-pressed", "true");
                RenderDayPreview(calendar, key, photos);
            });
            if (photos.length) {
                const image = day.querySelector("img");
                image.src = photos[0].image_path;
                image.hidden = false;
            }
        }

        grid.append(day);
        date.setUTCDate(date.getUTCDate() + 1);
    }
}

function RenderDayPreview(calendar, selected, photos) {
    const title = FormatCalendarDate(selected, { weekday: "long", day: "numeric", month: "long" });
    calendar.querySelector("#calendar-selected").textContent = title;
    calendar.querySelector("[data-calendar-count]").textContent = photos.length
        ? `${PhotoCount(photos.length)} · ${photos.length} détection${photos.length === 1 ? "" : "s"}`
        : "Aucune photo prise";

    const preview = calendar.querySelector(".calendar__photos");
    const template = calendar.querySelector("#calendar-photo-template");
    preview.replaceChildren();
    for (const capture of [...photos].reverse()) {
        const photo = template.content.firstElementChild.cloneNode(true);
        const time = photo.querySelector("time");
        time.dateTime = capture.date_capture.replace(" ", "T");
        time.textContent = capture.date_capture.slice(11, 16);
        const image = photo.querySelector("img");
        image.src = capture.image_path;
        image.alt = `Capture de ${time.textContent}`;
        if (capture.idEspece !== null && capture.idEspece !== undefined) {
            const link = photo.querySelector("a");
            link.href = `bird.html?id=${encodeURIComponent(capture.idEspece)}`;
            link.setAttribute("data-navigation", "");
            link.setAttribute("aria-label", `Ouvrir la fiche de l’oiseau photographié à ${time.textContent}`);
        }
        preview.append(photo);
    }
}

export function RenderCalendar(calendar, captures, requestedDate, demo) {
    const latest = captures[0]?.date_capture;
    const today = new Date();
    const currentMonth = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}`;
    const month = (requestedDate || latest || currentMonth).slice(0, 7);
    const firstDay = new Date(month + "-01T00:00:00Z");
    const previous = new Date(firstDay);
    const next = new Date(firstDay);
    previous.setUTCMonth(firstDay.getUTCMonth() - 1);
    next.setUTCMonth(firstDay.getUTCMonth() + 1);
    const lastDay = new Date(next);
    lastDay.setUTCDate(0);
    const selected = requestedDate.length === 10 ? requestedDate : latest?.slice(0, 10) || month + "-01";
    const demoQuery = demo ? "&demo=1" : "";

    const visits = new Map();
    for (const capture of captures) {
        const day = capture.date_capture.slice(0, 10);
        if (!visits.has(day)) visits.set(day, []);
        visits.get(day).push(capture);
    }

    const monthName = FormatCalendarDate(month + "-01", { month: "long", year: "numeric" });
    calendar.querySelector("#calendar-month").textContent = monthName;
    calendar.querySelector("[data-calendar-month]").textContent = monthName;
    calendar.querySelector("[data-calendar-total]").textContent = captures.length;
    calendar.querySelector("[data-calendar-visits]").textContent = visits.size;
    calendar.querySelector("[data-calendar-days]").textContent = `Sur les ${lastDay.getUTCDate()} jours du mois`;
    calendar.querySelector("[data-calendar-latest]").textContent = latest
        ? `${FormatCalendarDate(latest.slice(0, 10), { day: "numeric", month: "long" })} · ${latest.slice(11, 16)}`
        : "—";
    calendar.querySelector("[data-calendar-prev]").href = `?date=${previous.toISOString().slice(0, 7)}${demoQuery}`;
    calendar.querySelector("[data-calendar-next]").href = `?date=${next.toISOString().slice(0, 7)}${demoQuery}`;
    calendar.querySelector("[data-calendar-credits]").hidden = !demo;
    if (demo) {
        const mode = calendar.querySelector(".calendar__demo");
        mode.href = "calendar.html";
        mode.textContent = "Données d’exemple · quitter";
    }

    RenderCalendarGrid(calendar, firstDay, lastDay.getUTCDate(), visits, selected);
    RenderDayPreview(calendar, selected, visits.get(selected) || []);
}
