async function FetchData(path, options) {
    const response = await fetch(path, options);
    const result = await response.json();

    if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to load data");
    }

    return result.data;
}

export function ClassifyImage(file) {
    return FetchData("/api/classify", { method: "POST", body: file });
}

export function GetAllBirds() {
    return FetchData("/api/birds");
}

export function GetBirdById(id) {
    return FetchData(`/api/birds/${encodeURIComponent(id)}`);
}

export function GetObservationCity(id, key) {
    return FetchData(`/api/birds/${id}/observations/${key}/city`);
}

export async function GetCaptures(date = "", demo = false) {
    if (demo) {
        const url = new URL("../../../assets/data/calendar-demo.json", import.meta.url);
        const response = await fetch(url);
        if (!response.ok) throw new Error("NA");
        const captures = await response.json();
        return captures.filter(capture => capture.date_capture.startsWith(date));
    }

    return FetchData(date ? `/api/captures?date=${encodeURIComponent(date)}` : "/api/captures");
}
