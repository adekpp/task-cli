import type { Command } from "commander";
import { checkbox } from "@inquirer/prompts";
import chalk from "chalk";
import { ensureDb, readTasks, writeTasks } from "../db.js";
import { unscheduleToast } from "../scheduler.js";

export function registerDelete(program: Command) {
    program
        .command("delete")
        .alias("rm")
        .description("Delete tasks")
        .action(async () => {
            await ensureDb();
            const tasks = await readTasks();

            if (tasks.length === 0) {
                console.log(chalk.yellow("No tasks found"));
                return;
            }

            const ids = await checkbox({
                message: "Select tasks to delete (space to select, enter to confirm):",
                choices: tasks.map((t) => {
                    const status = t.status === "done" ? chalk.green("[done]") : chalk.yellow("[todo]");
                    return {
                        name: `${status} ${t.description}`,
                        value: t.id,
                    };
                }),
            });

            if (ids.length === 0) {
                console.log(chalk.yellow("No tasks selected"));
                return;
            }

            const selected = tasks.filter((t) => ids.includes(t.id));
            for (const task of selected) {
                if (task.notifyAt) {
                    await unscheduleToast(task.id);
                }
            }

            const remaining = tasks.filter((t) => !ids.includes(t.id));
            await writeTasks(remaining);

            for (const task of selected) {
                console.log(chalk.red(`Deleted: "${task.description}"`));
            }
        });
}
