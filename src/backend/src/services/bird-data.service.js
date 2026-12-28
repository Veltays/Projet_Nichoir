import { createLogger } from "../core/logger/index.js";

const logger = createLogger("BIRD DATA");
const profiles = new Map();
const speciesCache = new Map();
const inaturalist = "https://api.inaturalist.org/v1/taxa";
const gbif = "https://api.gbif.org/v1";
const birdFYI = "https://birdfyi.com/api/v1/birds/";
const photoLicenses = ["cc0", "cc-by", "cc-by-sa", "cc-by-nc", "cc-by-nc-sa"];

async function fetchJSON(url) {
    try {
        const response = await fetch(url, {
            headers: { "User-Agent": "NestEye/1.0 (educational birdhouse project)" },
            signal: AbortSignal.timeout(4500),
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = await response.json();
        if (data?.results && !Array.isArray(data.results)) return null;
        return data;
    } catch (error) {
        logger.warn(`${new URL(url).hostname} : ${error.message}`);
        return null;
    }
}

async function findSpecies(name) {
    const query = encodeURIComponent(name);
    const matches = value => value?.localeCompare(name, "fr", { sensitivity: "base" }) === 0;
    const taxa = await fetchJSON(`${inaturalist}?q=${query}&locale=en&rank=species`);
    const taxon = taxa?.results?.find(t => t.is_active && t.iconic_taxon_name === "Aves"
        && (matches(t.name) || matches(t.preferred_common_name) || matches(t.matched_term)));
    if (taxon) return taxon;

    // La base locale ne stocke que le nom commun. GBIF peut aussi le résoudre.
    const search = await fetchJSON(`${gbif}/species/search?q=${query}&rank=SPECIES&highertaxon_key=212`);
    const species = search?.results?.find(t => t.taxonomicStatus === "ACCEPTED" && t.class === "Aves"
        && (matches(t.canonicalName) || t.vernacularNames?.some(v => matches(v.vernacularName))));
    if (species) return {
        name: species.canonicalName,
        preferred_common_name: species.vernacularNames?.find(v => v.language === "eng")?.vernacularName,
    };
}

async function getPhotos(taxon) {
    if (!taxon.id) return [];
    const detail = await fetchJSON(`${inaturalist}/${taxon.id}?locale=en`);
    const photos = detail?.results?.[0]?.taxon_photos;
    const gallery = Array.isArray(photos) ? photos.map(item => item?.photo) : [];
    const unique = new Map();
    for (const photo of [taxon.default_photo, ...gallery]) {
        if (!photo?.medium_url || !photo.attribution || !photoLicenses.includes(photo.license_code)) continue;
        unique.set(photo.id, {
            url: photo.medium_url,
            credit: photo.attribution_name
                ? `${photo.attribution_name} · ${photo.license_code.toUpperCase().replace("CC-", "CC ")}`
                : photo.attribution,
            source: `https://www.inaturalist.org/photos/${photo.id}`,
        });
    }
    return [...unique.values()];
}

async function getTraits(name) {
    const birds = await fetchJSON(`${birdFYI}?search=${encodeURIComponent(name)}`);
    const bird = birds?.results?.find(item => item.scientific_name === name);
    if (!bird?.slug) return {};
    const detail = await fetchJSON(`${birdFYI}${encodeURIComponent(bird.slug)}/`);
    const traits = detail?.scientific_name === name ? detail : bird;
    return {
        habitat: traits.habitat_description || traits.habitats?.join?.(", "),
        diet: traits.diet,
        length: traits.length_cm,
        weight: traits.weight_g,
        plumage: traits.plumage,
        range: traits.geographic_range,
        source: `https://birdfyi.com/bird/${bird.slug}/`,
    };
}

async function loadProfile(name) {
    const taxon = await getSpecies(name);
    if (!taxon) return {};
    const scientificName = taxon.name;
    const query = encodeURIComponent(scientificName);
    const [photos, traits, wiki, classification, records] = await Promise.all([
        getPhotos(taxon),
        getTraits(scientificName),
        fetchJSON(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(scientificName.replaceAll(" ", "_"))}`),
        fetchJSON(`${gbif}/species/match?name=${query}`),
        fetchJSON(`${gbif}/occurrence/search?scientific_name=${query}&country=BE&has_coordinate=true&occurrence_status=present&limit=50`),
    ]);
    const taxonomy = classification?.canonicalName === scientificName ? classification : null;
    const observations = (records?.results ?? [])
        .filter(o => o?.species === scientificName && Number.isFinite(o.decimalLatitude) && Number.isFinite(o.decimalLongitude))
        .map(o => ({
            key: o.key,
            lat: o.decimalLatitude,
            lon: o.decimalLongitude,
            city: o.municipality || o.locality,
            date: o.eventDate?.split?.("T")[0],
            author: o.recordedBy,
            license: o.license,
        }));
    return {
        commonName: taxon.preferred_common_name,
        scientificName,
        family: taxonomy?.family,
        genus: taxonomy?.genus,
        order: taxonomy?.order,
        description: wiki?.type === "standard" ? wiki.extract : null,
        wikipedia: wiki?.content_urls?.desktop?.page,
        photos, traits, observations,
    };
}

export function getSpecies(name) {
    return cachedLookup(speciesCache, name, findSpecies);
}

export function getBirdProfile(name) {
    return cachedLookup(profiles, name, loadProfile);
}

function cachedLookup(cache, name, lookup) {
    const cached = cache.get(name);
    if (cached?.expires > Date.now()) return cached.data;
    const data = lookup(name).catch(error => {
        logger.warn(error.message);
        return {};
    });
    cache.set(name, { data, expires: Date.now() + 5 * 60 * 1000 });
    return data;
}

let nextLookup = 0;

export async function getObservationCity(point) {
    if (!point || point.city) return point?.city;
    if (Date.now() < nextLookup) return null;
    nextLookup = Infinity;
    const result = await fetchJSON(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${point.lat}&lon=${point.lon}&zoom=10&accept-language=en`);
    nextLookup = Date.now() + 1000;
    const address = result?.address;
    point.city = address?.city || address?.town || address?.village || address?.municipality;
    return point.city;
}
