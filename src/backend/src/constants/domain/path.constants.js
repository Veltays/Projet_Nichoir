import { fileURLToPath } from "node:url";

const source = new URL("../../../../", import.meta.url);

export const PUBLIC_DIR = fileURLToPath(new URL("public/", source));
export const DATABASE_PATH = fileURLToPath(new URL("backend/src/database/nesteys.sqlite", source));
export const PYTORCH_WORKER_PATH = fileURLToPath(new URL("pytorch/src/worker.py", source));
