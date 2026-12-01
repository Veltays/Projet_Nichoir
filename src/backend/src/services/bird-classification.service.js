import { createLogger } from "../core/logger/index.js";
import BirdRepository from "../repositories/domain/bird.repository.js";

const logger = createLogger("CLASSIFICATION");




async function classidfyBirdById(birdId) {
    logger.info(`Classification de l'oiseau avec l'ID ${birdId}}`);

    const birds = await BirdRepository.getById(birdId);

    console.log("Bird data:", birds);

    

    //appel du script python en envoyant l'image
    return bird;
}