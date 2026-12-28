import { createLogger } from "../core/logger/index.js";
import BirdRepository from "../repositories/domain/bird.repository.js";
import { getBirdProfile, getSpecies } from "./bird-data.service.js";

const logger = createLogger("BIRD");

export async function getAllBirds() {
    logger.info("Récupération de tous les oiseaux");
    const birds = await BirdRepository.getAll();
    return Promise.all(birds.map(async bird => {
        const species = await getSpecies(bird.Nom_Commun);
        return { ...bird, commonName: species?.preferred_common_name, scientificName: species?.name };
    }));
}

export async function getBirdById(id) {
    logger.info(`Récupération de l'oiseau avec l'ID ${id}`);
    const bird = await BirdRepository.getById(id);
    if (bird) bird.profile = await getBirdProfile(bird.Nom_Commun);
    return bird;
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
