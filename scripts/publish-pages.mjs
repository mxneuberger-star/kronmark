#!/usr/bin/env node
import { execSync } from "node:child_process";
import { cpSync, existsSync, mkdtempSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const run = (cmd, cwd = process.cwd()) =>
  execSync(cmd, { cwd, stdio: "inherit" });

run("npx vite build --config vite.pages.config.ts");
renameSync("dist-pages/pages.html", "dist-pages/index.html");
cpSync("dist-pages/index.html", "dist-pages/404.html");
writeFileSync("dist-pages/.nojekyll", "");

const remote = execSync("git remote get-url origin", { encoding: "utf8" }).trim();
const sha = execSync("git rev-parse --short HEAD", { encoding: "utf8" }).trim();
const tmp = mkdtempSync(join(tmpdir(), "kronmark-gh-pages-"));

try {
  cpSync("dist-pages", tmp, { recursive: true });
  run("git init -b gh-pages", tmp);
  run('git config user.name "mxneuberger-star"', tmp);
  run('git config user.email "mxneuberger-star@users.noreply.github.com"', tmp);
  run("git add -A", tmp);
  run(`git commit -m "Deploy Kronmark Pages (${sha})"`, tmp);
  run(`git push -f "${remote}" gh-pages:gh-pages`, tmp);
  console.log(`\nPublished Kronmark (${sha}) -> https://mxneuberger-star.github.io/kronmark/`);
} finally {
  rmSync(tmp, { recursive: true, force: true });
  if (existsSync("dist-pages")) rmSync("dist-pages", { recursive: true, force: true });
}
