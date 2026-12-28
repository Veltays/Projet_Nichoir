import { GetObservationCity } from "../api/api.js";
import { FormatCalendarDate } from "./calendar.js";

const unavailable = "NA";

function SelectObservation(card, id, point) {
    const city = card.querySelector("h3");
    const button = card.querySelector("button");
    city.textContent = point.city || unavailable;
    button.hidden = Boolean(point.city);
    button.onclick = async () => {
        button.hidden = true;
        city.textContent = "Searching…";
        point.city = await GetObservationCity(id, point.key).catch(() => null);
        if (card.dataset.key === String(point.key)) {
            city.textContent = point.city || unavailable;
            button.hidden = Boolean(point.city);
        }
    };
    card.dataset.key = point.key;
    const date = /^\d{4}-\d{2}-\d{2}$/.test(point.date) ? FormatCalendarDate(point.date, { day: "numeric", month: "short", year: "numeric" }) : point.date;
    card.querySelector("p:last-of-type").textContent = `${date || unavailable} · ${point.lat}, ${point.lon}`;
    const source = card.querySelector("[data-source=gbif]");
    source.href = `https://www.gbif.org/occurrence/${point.key}`;
    source.textContent = point.author ? `GBIF · ${point.author}` : "GBIF";
    const license = card.querySelector("[data-source=license]");
    license.hidden = !/^https?:\/\/creativecommons\.org\//.test(point.license);
    if (!license.hidden) license.href = point.license;
}

export async function RenderBirdMap(main, bird) {
    const points = bird.profile.observations || [];
    const container = main.querySelector(".bird__distribution-map");
    const card = main.querySelector(".bird__distribution-card");
    if (!points.length) {
        card.textContent = unavailable;
        return;
    }
    main.querySelector(".bird__distribution-header p").textContent = `Belgium · ${points.length} GBIF observations`;
    SelectObservation(card, bird.idEspece, points[0]);
    container.textContent = "Loading map…";
    try {
        const L = await import("https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet-src.esm.js");
        if (!main.isConnected) return;
        container.replaceChildren();
        const map = L.map(container, { scrollWheelZoom: false });
        L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
            maxZoom: 19,
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        }).addTo(map);
        const bounds = L.latLngBounds();
        for (const point of points) {
            const position = [point.lat, point.lon];
            bounds.extend(position);
            L.circleMarker(position, { radius: 5, color: "#fffef8", weight: 2, fillColor: "#bc6c25", fillOpacity: 1 })
                .on("click", () => SelectObservation(card, bird.idEspece, point))
                .addTo(map);
        }
        map.fitBounds(bounds, { padding: [12, 12], maxZoom: 12 });
        const observer = new MutationObserver(() => {
            if (!main.isConnected) {
                map.remove();
                observer.disconnect();
            }
        });
        observer.observe(main.parentNode, { childList: true });
    } catch (error) {
        container.textContent = unavailable;
        console.error(error);
    }
}
