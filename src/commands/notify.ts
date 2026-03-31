import type { Command } from "commander";
import chalk from "chalk";
import { ensureDb, readTasks } from "../db.js";
import { sendToast } from "../toast.js";

export function registerNotify(program: Command) {
    program
        .command("notify")
        .description("Show task summary as a Windows notification")
        .action(async () => {
            await ensureDb();
            const tasks = await readTasks();

            const todo = tasks.filter((t) => t.status === "todo").length;
            const done = tasks.filter((t) => t.status === "done").length;
            const total = tasks.length;

            let body: string;

            if (total === 0) {
                body = "Brak zadań na liście.";
            } else {
                const lines: string[] = [];
                lines.push(`Zadania: ${total} łącznie | Todo: ${todo} | Done: ${done}`);

                const pending = tasks.filter((t) => t.status === "todo").slice(0, 3);
                if (pending.length > 0) {
                    for (const t of pending) {
                        lines.push(`- ${t.description}`);
                    }
                    if (todo > 3) lines.push(`...i ${todo - 3} więcej`);
                }
                body = lines.join("\n");
            }

            const ok = await sendToast("Task CLI", body);
            if (ok) {
                console.log(chalk.green("Notification sent!"));
            } else {
                console.error(chalk.red("Failed to send notification."));
            }
        });
}
