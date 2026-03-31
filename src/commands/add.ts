import { randomUUID } from "crypto";
import type { Command } from "commander";
import chalk from "chalk";
import { ensureDb, readTasks, writeTasks } from "../db.js";
import { parseDuration, formatDuration } from "../duration.js";
import { scheduleToast } from "../scheduler.js";

export function registerAdd(program: Command) {
    program
        .command("add")
        .description("Add a new task")
        .argument("<description>", "task description")
        .option("--notify <duration>", "remind after duration (e.g. 10m, 1h, 1h30m)")
        .action(async (description: string, options: { notify?: string }) => {
            await ensureDb();
            const tasks = await readTasks();

            const task: Task = {
                id: randomUUID(),
                description,
                status: "todo",
                createdAt: new Date(),
                updatedAt: new Date(),
            };

            if (options.notify) {
                const ms = parseDuration(options.notify);
                if (!ms) {
                    console.error(chalk.red(`Invalid duration: "${options.notify}". Use format like 10m, 1h, 1h30m`));
                    return;
                }

                const triggerAt = new Date(Date.now() + ms);
                const result = await scheduleToast(task.id, description, triggerAt);
                if (result.ok) {
                    task.notifyAt = triggerAt.toISOString();
                    console.log(chalk.cyan(`Reminder scheduled for ${formatDuration(ms)} from now (${triggerAt.toLocaleTimeString("pl-PL")})`));
                } else {
                    console.error(chalk.red("Failed to schedule reminder:"), result.error);
                    console.log(chalk.yellow("Task will be added without a reminder."));
                }
            }

            tasks.push(task);
            await writeTasks(tasks);
            console.log(chalk.green(`Added task: "${description}"`));
        });
}
