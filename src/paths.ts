import { join } from "path";

const TEMP_DIR = process.env.TEMP ?? process.env.TMP ?? "C:\\Windows\\Temp";
const DATA_DIR = join(process.env.APPDATA ?? process.env.HOME ?? ".", "task-cli");

export function tempPath(filename: string): string {
    return join(TEMP_DIR, filename);
}

export function dataPath(filename: string): string {
    return join(DATA_DIR, filename);
}

export const ICON_PATH = join(DATA_DIR, "icon.png");
