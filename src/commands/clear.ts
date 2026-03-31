import type { Command } from "commander";
import { confirm } from "@inquirer/prompts";
import chalk from "chalk";
import { ensureDb, readTasks, writeTasks } from "../db.js";
import { unscheduleToast } from "../scheduler.js";

export function registerClear(program: Command) {
    program
        .command("clear")
        .description("Clear all tasks")
        .action(async () => {
            await ensureDb();
            const tasks = await readTasks();

            if (tasks.length === 0) {
                console.log(chalk.yellow("No tasks to clear"));
                return;
            }

            console.log(chalk.red(`This will delete all ${tasks.length} tasks.`));
            const ok = await confirm({ message: "Are you sure?", default: false });

            if (!ok) {
                console.log(chalk.gray("Cancelled"));
                return;
            }

            for (const task of tasks) {
                if (task.notifyAt) {
                    await unscheduleToast(task.id);
                }
            }

            await writeTasks([]);
            console.log(chalk.green(`Cleared ${tasks.length} tasks`));
        });
}
