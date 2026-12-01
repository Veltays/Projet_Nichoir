export function getBirdId(value) {
    const id = Number(value);
    if (!/^\d+$/.test(value) || !Number.isSafeInteger(id) || id < 1) return;
    return id;
}

export function getBirdName(body) {
    const name = body?.name ?? body?.Nom_Commun;
    return typeof name === "string" ? name.trim() : "";
}
