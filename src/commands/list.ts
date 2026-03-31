import type { Command } from "commander";
import chalk from "chalk";
import { ensureDb, readTasks } from "../db.js";

const VALID_STATUSES = ["todo", "done"];
const DEFAULT_PER_PAGE = 15;

function renderPage(tasks: Task[], page: number, perPage: number) {
    const totalPages = Math.ceil(tasks.length / perPage);
    const start = (page - 1) * perPage;
    const slice = tasks.slice(start, start + perPage);

    console.clear();
    for (const [i, task] of slice.entries()) {
        const status = task.status === "done"
            ? chalk.green("[done]")
            : chalk.yellow("[todo]");
        const index = chalk.gray(`${start + i + 1}.`);
        console.log(`${index} ${status} ${task.description}`);
    }

    if (totalPages > 1) {
        const prev = page > 1 ? chalk.cyan("← prev") : chalk.gray("← prev");
        const next = page < totalPages ? chalk.cyan("next →") : chalk.gray("next →");
        console.log(chalk.gray(`\nPage ${page}/${totalPages} (${tasks.length} tasks)  `) + prev + chalk.gray("  |  ") + next + chalk.gray("  | q to quit"));
    }
}

function interactiveList(tasks: Task[], startPage: number, perPage: number): Promise<void> {
    const totalPages = Math.ceil(tasks.length / perPage);
    let page = startPage;

    renderPage(tasks, page, perPage);

    if (totalPages <= 1 || !process.stdin.isTTY) return Promise.resolve();

    return new Promise((resolve) => {
        const stdin = process.stdin;
        try {
            stdin.setRawMode(true);
        } catch {
            resolve();
            return;
        }
        stdin.resume();

        const onData = (key: Buffer) => {
            const code = key.toString("hex");

            // Right arrow: 1b5b43, Left arrow: 1b5b44
            if (code === "1b5b43" && page < totalPages) {
                page++;
                renderPage(tasks, page, perPage);
            } else if (code === "1b5b44" && page > 1) {
                page--;
                renderPage(tasks, page, perPage);
            } else if (key.toString() === "q" || code === "03" || code === "1b") {
                // q, Ctrl+C, Escape
                stdin.setRawMode(false);
                stdin.removeListener("data", onData);
                stdin.pause();
                resolve();
            }
        };

        stdin.on("data", onData);
    });
}

export function registerList(program: Command) {
    program
        .command("list")
        .alias("ls")
        .description("List tasks")
        .option("--status <status>", "filter by status (todo, done)")
        .option("--page <number>", "page number", "1")
        .option("--per-page <number>", "tasks per page", String(DEFAULT_PER_PAGE))
        .action(async (options: { status?: string; page: string; perPage: string }) => {
            await ensureDb();

            if (options.status && !VALID_STATUSES.includes(options.status)) {
                console.error(chalk.red(`Invalid status "${options.status}". Valid: ${VALID_STATUSES.join(", ")}`));
                return;
            }

            let tasks = await readTasks();

            if (options.status) {
                tasks = tasks.filter((t) => t.status === options.status);
            }

            if (tasks.length === 0) {
                console.log(chalk.yellow("No tasks found"));
                return;
            }

            const perPage = Math.max(1, parseInt(options.perPage) || DEFAULT_PER_PAGE);
            const totalPages = Math.ceil(tasks.length / perPage);
            const page = Math.min(Math.max(1, parseInt(options.page) || 1), totalPages);

            await interactiveList(tasks, page, perPage);
        });
}
