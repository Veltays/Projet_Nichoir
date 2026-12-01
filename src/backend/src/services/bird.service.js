import { createLogger } from "../core/logger/index.js";
import BirdRepository from "../repositories/domain/bird.repository.js";

const logger = createLogger("BIRD");

function toBird({ idEspece, Nom_Commun }) {
    return { id: idEspece, name: Nom_Commun };
}

export async function getAllBirds() {
    logger.info("Récupération de tous les oiseaux");
    const birds = await BirdRepository.getAll();
    return birds.map(bird => ({ ...toBird(bird), imagePath: bird.image_path }));
}

export async function getBirdById(id) {
    const bird = await BirdRepository.getById(id);
    if (!bird) return;

    const images = await BirdRepository.getImagePaths(id);
    return { ...toBird(bird), images };
}

export async function addBird(name) {
    return toBird(await BirdRepository.create(name));
}

export async function updateBird(id, name) {
    const { updated } = await BirdRepository.update(id, name);
    return updated ? { id, name } : undefined;
}

export async function deleteBird(id) {
    const { deleted } = await BirdRepository.delete(id);
    return deleted;
}
