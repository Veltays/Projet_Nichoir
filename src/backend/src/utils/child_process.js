import { spawn } from "node:child_process";
import { createInterface } from "node:readline";

export function createWorker(command, args = []) {
    const process = spawn(command, args, {
        stdio: ["pipe", "pipe", "inherit"]
    });

    const reader = createInterface({
        input: process.stdout
    });
    const lines = reader[Symbol.asyncIterator]();
    process.on("error", () => reader.close());
    process.stdin.on("error", () => reader.close());

    return {
        async send(data) {
            process.stdin.write(`${data}\n`);

            const { value, done } = await lines.next();
            if (done) throw new Error("Le worker Python est arrêté");
            return value;
        },

        stop() {
            process.kill();
        }
    };
}
