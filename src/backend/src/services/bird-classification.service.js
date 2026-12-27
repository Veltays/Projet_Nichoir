import { join } from "node:path";
import { tmpdir } from "node:os";
import { mkdtemp, writeFile, rm } from "node:fs/promises";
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

    const result = await predictImage(join(PUBLIC_DIR, imagePath));
    if (!result) throw new Error("Impossible de classifier l’image");
    return result;
}

async function predictImage(path) {
    if (!worker) {
        worker = createWorker("python", [PYTORCH_WORKER_PATH]);
    }

    const current = worker;

    try {
        const response = await current.send(path);
        const result = JSON.parse(response);

        return result.error ? null : result;
    } catch (error) {
        if (worker === current) {
            current.stop();
            worker = undefined;
        }
        throw error;
    }
}

export async function classifyUpload(bytes) {
    const directory = await mkdtemp(join(tmpdir(), "nesteye-"));
    try {
        const path = join(directory, "photo");
        await writeFile(path, bytes);
        return await predictImage(path);
    } finally {
        await rm(directory, { recursive: true, force: true });
    }
}
