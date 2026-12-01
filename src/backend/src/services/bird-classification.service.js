import { join } from "node:path";
import { PUBLIC_DIR, PYTORCH_WORKER_PATH } from "../constants/domain/path.constants.js";
import { createLogger } from "../core/logger/index.js";
import BirdRepository from "../repositories/domain/bird.repository.js";
import { createWorker } from "../utils/child_process.js";

const logger = createLogger("CLASSIFICATION");
let worker;

export async function classifyBirdById(birdId) {
    logger.info(`Classification de l'oiseau avec l'ID ${birdId}`);
    const bird = await BirdRepository.getById(birdId);
    const imagePath = bird?.images[0];
    if (!imagePath) return;

    worker ??= createWorker("python", [PYTORCH_WORKER_PATH]);
    const result = JSON.parse(await worker.send(join(PUBLIC_DIR, imagePath)));
    if (result.error) throw new Error("Impossible de classifier l’image");
    return result;
}
