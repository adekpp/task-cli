import type { Command } from "commander";
import { checkbox } from "@inquirer/prompts";
import chalk from "chalk";
import { ensureDb, readTasks, writeTasks } from "../db.js";

export function registerTodo(program: Command) {
    program
        .command("todo")
        .description("Mark tasks as todo")
        .action(async () => {
            await ensureDb();
            const tasks = await readTasks();
            const doneTasks = tasks.filter((t) => t.status === "done");

            if (doneTasks.length === 0) {
                console.log(chalk.yellow("No done tasks found"));
                return;
            }

            const ids = await checkbox({
                message: "Select tasks to mark as todo (space to select, enter to confirm):",
                choices: doneTasks.map((t) => ({
                    name: `${chalk.green("[done]")} ${t.description}`,
                    value: t.id,
                })),
            });

            if (ids.length === 0) {
                console.log(chalk.yellow("No tasks selected"));
                return;
            }

            for (const id of ids) {
                const task = tasks.find((t) => t.id === id)!;
                task.status = "todo";
                task.updatedAt = new Date();
                console.log(chalk.yellow(`Todo: "${task.description}"`));
            }

            await writeTasks(tasks);
        });
}
