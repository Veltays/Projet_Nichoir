import { DatabaseSync } from "node:sqlite";
import { DATABASE_PATH } from "../constants/domain/path.constants.js";

let db;

export default function OpenDB() {
    db ??= new DatabaseSync(DATABASE_PATH);
    return db;
}
