// PostToolUse hook: lint (and autofix) the edited file. Exit 2 shows the errors to the agent.
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import process from "node:process";

const file = JSON.parse(readFileSync(0, "utf8")).tool_input?.file_path;
if (!file || !/\.tsx?$/.test(file)) process.exit(0);

const run = spawnSync(
  "npx",
  ["--no-install", "eslint", "--fix", "--no-warn-ignored", file],
  { cwd: process.env.CLAUDE_PROJECT_DIR, encoding: "utf8", shell: process.platform === "win32" },
);
if (run.status !== 0) {
  process.stderr.write(run.stdout + run.stderr);
  process.exit(2);
}
