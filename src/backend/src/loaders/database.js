import { DatabaseSync } from "node:sqlite";
import { fileURLToPath } from "node:url";

const databasePath = fileURLToPath(new URL("../database/nesteys.sqlite", import.meta.url));
let db;

export default function OpenDB() {
    db ??= new DatabaseSync(databasePath);
    return db;
}
