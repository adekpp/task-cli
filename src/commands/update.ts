import type { Command } from "commander";
import { input } from "@inquirer/prompts";
import chalk from "chalk";
import { ensureDb, readTasks, writeTasks } from "../db.js";
import { pickTask } from "../ui.js";
import { unscheduleToast, scheduleToast } from "../scheduler.js";

export function registerUpdate(program: Command) {
    program
        .command("update")
        .alias("edit")
        .description("Update a task's description")
        .action(async () => {
            await ensureDb();
            const tasks = await readTasks();
            const task = await pickTask(tasks, "Select task to update:");

            if (!task) return;

            const description = await input({
                message: "New description:",
                validate: (v) => v.trim().length > 0 || "Description cannot be empty",
            });

            if (task.notifyAt) {
                const triggerAt = new Date(task.notifyAt);
                if (triggerAt.getTime() > Date.now()) {
                    await unscheduleToast(task.id);
                    const result = await scheduleToast(task.id, description, triggerAt);
                    if (!result.ok) {
                        delete task.notifyAt;
                        console.log(chalk.yellow("Reminder could not be rescheduled."));
                    }
                } else {
                    delete task.notifyAt;
                    console.log(chalk.yellow("Reminder has already passed and was removed."));
                }
            }

            task.description = description;
            task.updatedAt = new Date();
            await writeTasks(tasks);
            console.log(chalk.green(`Updated: "${description}"`));
        });
}
