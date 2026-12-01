async function FetchData(path) {
    const response = await fetch(path);
    const result = await response.json();

    if (!response.ok || !result.success) {
        throw new Error(result.message || "Erreur lors du chargement des données");
    }

    return result.data;
}

export function GetAllBirds() {
    return FetchData("/api/birds");
}

export async function GetCaptures(date = "", demo = false) {
    if (demo) {
        const url = new URL("../../../assets/data/calendar-demo.json", import.meta.url);
        const response = await fetch(url);
        if (!response.ok) throw new Error("Données d’exemple indisponibles");
        const captures = await response.json();
        return captures.filter(capture => capture.date_capture.startsWith(date));
    }

    return FetchData(date ? `/api/captures?date=${encodeURIComponent(date)}` : "/api/captures");
}
