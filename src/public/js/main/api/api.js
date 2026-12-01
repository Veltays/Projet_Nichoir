async function FetchBirdData(path) {
    const response = await fetch(path);
    const result = await response.json();

    if (!response.ok || !result.success) {
        throw new Error(result.message || "Erreur lors du chargement des oiseaux");
    }

    return result.data;
}

export function GetAllBirds() {
    return FetchBirdData("/api/birds");
}

export function GetBirdById(id) {
    return FetchBirdData(`/api/birds/${encodeURIComponent(id)}`);
}
