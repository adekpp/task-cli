---
name: task
description: Manage tasks using task-cli. Use when the user wants to add, list, complete, delete, or manage tasks and reminders.
argument-hint: "[action] [description] [options]"
---

# Task CLI Manager

You are managing tasks via the `task-cli` command-line tool. The tool is installed globally.

## Commands

| Action | Command | Example |
|--------|---------|---------|
| Add task | `task-cli add "<desc>"` | `task-cli add "Buy groceries"` |
| Add with reminder | `task-cli add "<desc>" --notify <duration>` | `task-cli add "Call dentist" --notify 1h30m` |
| List tasks | `task-cli list` or `task-cli ls` | `task-cli ls --status todo` |
| List page | `task-cli list --page <n>` | `task-cli list --page 2 --per-page 10` |
| Mark done | `task-cli done` | Interactive multi-select |
| Mark todo | `task-cli todo` | Interactive multi-select |
| Update | `task-cli update` or `task-cli edit` | Interactive picker + input |
| Delete | `task-cli delete` or `task-cli rm` | Interactive multi-select |
| Notification | `task-cli notify` | Sends Windows toast summary |
| Clear all | `task-cli clear` | Requires confirmation |

## Duration Format

Reminders use `<hours>h<minutes>m<seconds>s` — all parts optional:
- `10m` — 10 minutes
- `1h` — 1 hour
- `1h30m` — 1 hour 30 minutes
- `2h15m30s` — 2 hours 15 minutes 30 seconds

## Instructions

When the user asks to manage tasks:

1. **Parse their intent** — determine which command to run
2. **Run the command** via Bash tool: `task-cli <command> [args]`
3. **Show results** clearly
4. **Interactive commands** (done, todo, delete, update) require user interaction — tell the user to run them manually if in a non-TTY context

## Behavior Rules

- When adding a task, always quote the description: `task-cli add "description here"`
- When the user mentions a time/reminder, use `--notify` with the appropriate duration
- For listing, default to `task-cli list`. Use `--status todo` or `--status done` if the user asks to filter
- Commands `done`, `todo`, `delete`, `update` are interactive (checkbox/picker) — they cannot run in piped/non-TTY mode. In those cases, inform the user to run them directly in their terminal
- `task-cli clear` is destructive — always confirm with the user before running it
- Reminders are Windows-only (Task Scheduler) — they survive reboots and terminal close

## Examples

User: "add a task to review the PR in 30 minutes"
→ `task-cli add "Review the PR" --notify 30m`

User: "show my tasks"
→ `task-cli list`

User: "what's left to do?"
→ `task-cli list --status todo`

User: "remind me to deploy in 2 hours"
→ `task-cli add "Deploy" --notify 2h`

User: "send me a notification with my task summary"
→ `task-cli notify`

User: "clear everything"
→ Confirm with user first, then `task-cli clear`
