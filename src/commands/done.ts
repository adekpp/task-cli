import type { Command } from "commander";
import { checkbox } from "@inquirer/prompts";
import chalk from "chalk";
import { ensureDb, readTasks, writeTasks } from "../db.js";
import { unscheduleToast } from "../scheduler.js";

export function registerDone(program: Command) {
    program
        .command("done")
        .description("Mark tasks as done")
        .action(async () => {
            await ensureDb();
            const tasks = await readTasks();
            const todoTasks = tasks.filter((t) => t.status === "todo");

            if (todoTasks.length === 0) {
                console.log(chalk.yellow("No todo tasks found"));
                return;
            }

            const ids = await checkbox({
                message: "Select tasks to mark as done (space to select, enter to confirm):",
                choices: todoTasks.map((t) => ({
                    name: `${chalk.yellow("[todo]")} ${t.description}`,
                    value: t.id,
                })),
            });

            if (ids.length === 0) {
                console.log(chalk.yellow("No tasks selected"));
                return;
            }

            for (const id of ids) {
                const task = tasks.find((t) => t.id === id)!;
                if (task.notifyAt) {
                    await unscheduleToast(task.id);
                    delete task.notifyAt;
                }
                task.status = "done";
                task.updatedAt = new Date();
                console.log(chalk.green(`Done: "${task.description}"`));
            }

            await writeTasks(tasks);
        });
}
