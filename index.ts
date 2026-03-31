import { Command } from "commander";
import chalk from "chalk";
import { registerAdd } from "./src/commands/add.js";
import { registerList } from "./src/commands/list.js";
import { registerUpdate } from "./src/commands/update.js";
import { registerDelete } from "./src/commands/delete.js";
import { registerDone } from "./src/commands/done.js";
import { registerTodo } from "./src/commands/todo.js";
import { registerNotify } from "./src/commands/notify.js";
import { registerClear } from "./src/commands/clear.js";
import { registerSetupSkill } from "./src/commands/setup-skill.js";

function stripAnsi(s: string) {
  return s.replace(/\x1b\[[0-9;]*m/g, "");
}

function boxLine(text: string, width: number) {
  const visible = stripAnsi(text).length;
  const pad = width - visible;
  const left = Math.floor(pad / 2);
  const right = pad - left;
  return `  ${chalk.cyan.bold("║")}${" ".repeat(left)}${text}${" ".repeat(right)}${chalk.cyan.bold("║")}`;
}

function showWelcome() {
  const W = 44;
  const bar = "═".repeat(W);
  const title = chalk.white.bold("Task CLI") + " " + chalk.gray("v1.0.0");
  const subtitle = chalk.gray("Simple task tracker for Windows");

  const logo = `
  ${chalk.cyan.bold(`╔${bar}╗`)}
${boxLine(title, W)}
${boxLine(subtitle, W)}
  ${chalk.cyan.bold(`╚${bar}╝`)}`;

  const cmds: [string, string, string][] = [
    ["add <desc>",              "",       "Add a new task"],
    ["add <desc> --notify 1h",  "",       "Add with reminder"],
    ["list | ls",               "",       "List all tasks"],
    ["list --status todo",      "",       "Filter by status"],
    ["update | edit",           "",       "Update description"],
    ["delete | rm",             "",       "Delete tasks"],
    ["done",                    "",       "Mark as done"],
    ["todo",                    "",       "Mark as todo"],
    ["notify",                  "",       "Send Windows notification"],
    ["clear",                   "",       "Clear all tasks"],
    ["setup-skill",             "",       "Install Claude Code /task skill"],
  ];

  const col = 38;
  const cmdLines = cmds.map(([cmd, , desc]) => {
    const left = `task-cli ${cmd}`;
    const pad = " ".repeat(Math.max(1, col - left.length));
    return `    ${chalk.cyan(left)}${pad}${desc}`;
  }).join("\n");

  const commands = `
  ${chalk.white.bold("Commands:")}

${cmdLines}

  ${chalk.white.bold("Reminders:")}

    Use ${chalk.cyan("--notify")} with ${chalk.cyan("add")} to schedule a Windows notification.
    Format: ${chalk.yellow("<hours>h<minutes>m<seconds>s")} e.g. ${chalk.yellow("1h30m")}
    Runs natively via Windows Task Scheduler ${chalk.gray("(no background process)")}

  ${chalk.white.bold("Pagination:")}

    ${chalk.cyan("task-cli list --page 2")}              Navigate pages
    ${chalk.cyan("task-cli list --per-page 10")}         Set page size
    Use ${chalk.yellow("← →")} arrow keys to browse, ${chalk.yellow("q")} to quit
`;

  const author = `  ${chalk.gray("Author:")} ${chalk.white("Adrian Pietryga")} ${chalk.gray("— https://github.com/adekpp")}
`;

  console.log(logo);
  console.log(commands);
  console.log(author);
}

const program = new Command();

program
  .name("task-cli")
  .description("A simple task tracker CLI")
  .version("1.0.0")
  .action(() => {
    showWelcome();
  });

registerAdd(program);
registerList(program);
registerUpdate(program);
registerDelete(program);
registerDone(program);
registerTodo(program);
registerNotify(program);
registerClear(program);
registerSetupSkill(program);

program.parse();
