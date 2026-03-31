#!/usr/bin/env node

import { existsSync } from "fs";
import { join } from "path";
import { homedir } from "os";

const claudeDir = join(homedir(), ".claude");
const hasClaudeCode = existsSync(claudeDir);

if (hasClaudeCode) {
    console.log("");
    console.log("  Claude Code detected!");
    console.log("  Run \x1b[36mtask-cli setup-skill\x1b[0m to install the /task skill for Claude Code.");
    console.log("");
}
