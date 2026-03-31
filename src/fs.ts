import { writeFileSync } from "fs";
import { spawn } from "child_process";

export function writeUtf8Bom(path: string, content: string) {
    const bom = Buffer.from([0xEF, 0xBB, 0xBF]);
    const body = Buffer.from(content, "utf-8");
    writeFileSync(path, Buffer.concat([bom, body]));
}

export function writeFile(path: string, content: string) {
    writeFileSync(path, content, "utf-8");
}

export function runProcess(command: string, args: string[]): Promise<{ exitCode: number; stdout: string; stderr: string }> {
    return new Promise((resolve) => {
        const proc = spawn(command, args, { stdio: ["ignore", "pipe", "pipe"] });
        let stdout = "";
        let stderr = "";
        proc.stdout.on("data", (data: Buffer) => { stdout += data.toString(); });
        proc.stderr.on("data", (data: Buffer) => { stderr += data.toString(); });
        proc.on("close", (code) => {
            resolve({ exitCode: code ?? 1, stdout: stdout.trim(), stderr: stderr.trim() });
        });
    });
}
