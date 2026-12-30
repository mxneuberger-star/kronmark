#!/usr/bin/env node
// Veröffentlicht den aktuellen Commit auf gh-pages: ein normaler Folge-Commit, kein Force-Push.
// So bleibt jeder frühere Live-Stand per Revert wiederherstellbar.
// Aufruf: node scripts/publish-pages.mjs [--dry-run]
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdtempSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const dryRun = process.argv.includes("--dry-run");
const git = (args, cwd = process.cwd()) => execFileSync("git", args, { cwd, encoding: "utf8" }).trim();
const fail = (msg) => {
  console.error(`Abbruch: ${msg}`);
  process.exit(1);
};

git(["fetch", "-q", "origin"]);
const sha = git(["rev-parse", "--short", "HEAD"]);
if (git(["status", "--porcelain"])) fail("Arbeitsverzeichnis ist nicht sauber.");
if (!dryRun && git(["rev-parse", "HEAD"]) !== git(["rev-parse", "origin/main"])) fail("HEAD ist nicht origin/main. Erst main zusammenführen, dann veröffentlichen.");

execFileSync("npx", ["vite", "build", "--config", "vite.pages.config.ts"], { stdio: "inherit" });
if (git(["status", "--porcelain"])) fail("Der Build hat eingecheckte Dateien geändert. Ursache klären, dann committen.");
renameSync("dist-pages/pages.html", "dist-pages/index.html");
for (const copy of ["404.html", "pages.html"]) cpSync("dist-pages/index.html", join("dist-pages", copy));
writeFileSync("dist-pages/.nojekyll", "");

const tmp = mkdtempSync(join(tmpdir(), "kronmark-gh-pages-"));
const tree = join(tmp, "live");
try {
  git(["worktree", "add", "-q", "--detach", tree, "origin/gh-pages"]);
  // Dateien des letzten Live-Stands bleiben eine Runde liegen, damit offene Tabs ihre Module noch nachladen können.
  const previous = new Set([...readFileSync(join(tree, "index.html"), "utf8").matchAll(/assets\/([\w.-]+\.(?:js|css))/g)].map((m) => m[1]));
  for (let grew = true; grew; ) {
    grew = false;
    for (const name of [...previous]) {
      const file = join(tree, "assets", name);
      if (!existsSync(file) || !name.endsWith(".js")) continue;
      for (const m of readFileSync(file, "utf8").matchAll(/([\w.-]+-[\w-]+\.(?:js|css))/g)) {
        if (!previous.has(m[1]) && existsSync(join(tree, "assets", m[1]))) {
          previous.add(m[1]);
          grew = true;
        }
      }
    }
  }
  for (const name of readdirSync(tree)) if (name !== ".git" && name !== "assets") rmSync(join(tree, name), { recursive: true, force: true });
  for (const name of readdirSync(join(tree, "assets"))) if (!previous.has(name)) rmSync(join(tree, "assets", name), { recursive: true, force: true });
  cpSync("dist-pages", tree, { recursive: true });
  git(["add", "-A"], tree);
  if (!git(["status", "--porcelain"], tree)) console.log("Live-Stand ist bereits aktuell.");
  else {
    const name = git(["log", "-1", "--format=%an"]);
    const email = git(["log", "-1", "--format=%ae"]);
    git(["-c", `user.name=${name}`, "-c", `user.email=${email}`, "commit", "-q", "-m", `Deploy Kronmark Pages (main ${sha})`], tree);
    console.log(git(["show", "--shortstat", "--format=%h %s", "HEAD"], tree));
    if (dryRun) console.log("Probelauf: nichts hochgeladen.");
    else {
      execFileSync("git", ["push", "origin", "HEAD:gh-pages"], { cwd: tree, stdio: "inherit" });
      console.log(`\nVeröffentlicht: Kronmark (${sha}) -> https://mxneuberger-star.github.io/kronmark/`);
    }
  }
} finally {
  if (existsSync(tree)) git(["worktree", "remove", "--force", tree]);
  rmSync(tmp, { recursive: true, force: true });
  rmSync("dist-pages", { recursive: true, force: true });
}
