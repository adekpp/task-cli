import { search } from "@inquirer/prompts";
import chalk from "chalk";

export async function pickTask(tasks: Task[], message: string): Promise<Task | null> {
    if (tasks.length === 0) {
        console.log(chalk.yellow("No tasks found"));
        return null;
    }

    const id = await search({
        message,
        source: (term) => {
            const query = term?.trim();
            const filtered = query
                ? tasks.filter((t) => t.description.toLowerCase().includes(query.toLowerCase()))
                : tasks;

            return filtered.map((t) => {
                const status = t.status === "done" ? chalk.green("[done]") : chalk.yellow("[todo]");
                return {
                    name: `${status} ${t.description}`,
                    value: t.id,
                };
            });
        },
    });

    return tasks.find((t) => t.id === id) ?? null;
}
