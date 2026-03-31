import { dirname } from "path";
import { existsSync, readFileSync, writeFileSync, mkdirSync } from "fs";
import { dataPath } from "./paths.js";

const DB_PATH = dataPath("db.json");

export async function ensureDb() {
    mkdirSync(dirname(DB_PATH), { recursive: true });
    if (!existsSync(DB_PATH) || readFileSync(DB_PATH, "utf-8").trim() === "") {
        writeFileSync(DB_PATH, "[]");
    }
}

export async function readTasks(): Promise<Task[]> {
    if (!existsSync(DB_PATH)) return [];
    const raw = readFileSync(DB_PATH, "utf-8");
    try {
        return JSON.parse(raw) as Task[];
    } catch {
        writeFileSync(DB_PATH, "[]");
        return [];
    }
}

export async function writeTasks(tasks: Task[]) {
    mkdirSync(dirname(DB_PATH), { recursive: true });
    writeFileSync(DB_PATH, JSON.stringify(tasks, null, 2));
}
