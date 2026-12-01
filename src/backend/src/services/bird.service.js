import { createLogger } from "../core/logger/index.js";
import BirdRepository from "../repositories/domain/bird.repository.js";

const logger = createLogger("BIRD");

export function getAllBirds() {
    logger.info("Récupération de tous les oiseaux");
    return BirdRepository.getAll();
}

export function getBirdById(id) {
    logger.info(`Récupération de l'oiseau avec l'ID ${id}`);
    return BirdRepository.getById(id);
}

export function addBird(name) {
    logger.info(`Ajout de l'oiseau ${name}`);   
    return BirdRepository.create(name);
}

export async function updateBird(id, name) {
    const { bird } = await BirdRepository.update(id, name);
    return bird;
}

export async function deleteBird(id) {
    const { deleted } = await BirdRepository.delete(id);
    return deleted;
}
