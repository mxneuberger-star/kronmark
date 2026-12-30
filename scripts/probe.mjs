#!/usr/bin/env node
// Probe: führt main und alle offenen Pakete in einem Wegwerf-Ordner zusammen und prüft den gemeinsamen Stand.
// Ändert weder den eigenen Arbeitsordner noch einen Zweig, veröffentlicht nichts.
//   npm run probe                  alle offenen Pull Requests, Schnelllauf
//   npm run probe -- --voll        mit Browser-Prüfungen
//   npm run probe -- 2 5           nur diese Pull Requests, in dieser Reihenfolge
// Exit 0 = passt zusammen und ist grün, 1 = Konflikt oder rote Prüfung, 2 = nicht prüfbar.
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const TEXTS = "public/game/km-texts.bin";

export function parseArgs(args) {
  const bad = args.filter((a) => a !== "--voll" && !/^\d+$/.test(a));
  return { voll: args.includes("--voll"), numbers: args.filter((a) => /^\d+$/.test(a)).map(Number), bad };
}

/** Die Probe führt Code aus. Pakete aus fremden Kopien (Forks) des öffentlichen Repositorys bleiben deshalb immer draußen. */
export function ownPulls(pulls, repo) {
  return pulls.filter((p) => p.head.repo?.full_name?.toLowerCase() === repo.toLowerCase());
}

/** Führt die Stände nacheinander zusammen. Ein Paket mit Konflikt wird ausgelassen und gemeldet, die übrigen laufen weiter. */
export function mergeAll(cwd, heads) {
  const git = (...args) => spawnSync("git", args, { cwd, encoding: "utf8" });
  return heads.map(({ name, ref }) => {
    const merged = git("-c", "user.name=Probe", "-c", "user.email=probe@localhost", "merge", "--no-edit", "--no-ff", ref);
    if (merged.status === 0) return { name, conflicts: [] };
    const files = git("diff", "--name-only", "--diff-filter=U").stdout.trim().split("\n").filter(Boolean);
    const real = files.filter((f) => f !== TEXTS);
    if (files.length && !real.length) {
      // Die Texttabelle entsteht beim Build neu, ihr Konflikt ist keiner.
      git("checkout", "--ours", "--", TEXTS);
      git("add", TEXTS);
      git("-c", "user.name=Probe", "-c", "user.email=probe@localhost", "commit", "--no-edit");
      return { name, conflicts: [] };
    }
    git("merge", "--abort");
    return { name, conflicts: real.length ? real : [merged.stderr.trim() || merged.stdout.trim()] };
  });
}

function main() {
  const { voll, numbers, bad } = parseArgs(process.argv.slice(2));
  if (bad.length) {
    console.error(`Unbekannt: ${bad.join(", ")}`);
    return 2;
  }
  const out = (cmd, ...args) => execFileSync(cmd, args, { cwd: root, encoding: "utf8" }).trim();
  const repo = out("git", "remote", "get-url", "origin").match(/([^/:]+\/[^/]+?)(?:\.git)?$/)[1];
  const all = JSON.parse(out("gh", "api", `repos/${repo}/pulls?state=open&per_page=100&sort=created&direction=asc`));
  const open = ownPulls(all, repo);
  for (const p of all) if (!open.includes(p)) console.log(`fremd    #${p.number} (nicht aus ${repo}, wird nie ausgeführt)`);
  const missing = numbers.filter((n) => !open.some((p) => p.number === n));
  if (missing.length) {
    console.error(`Nicht offen oder nicht aus dem eigenen Repository: ${missing.join(", ")}`);
    return 2;
  }
  const prs = numbers.length ? numbers.map((n) => open.find((p) => p.number === n)) : open;
  out("git", "fetch", "-q", "origin", "main", ...prs.map((p) => `pull/${p.number}/head`));
  const dir = join(mkdtempSync(join(tmpdir(), "km-probe-")), "stand");
  out("git", "worktree", "add", "-q", "--detach", dir, "origin/main");
  let code = 1;
  try {
    let conflicted = false;
    for (const { name, conflicts } of mergeAll(dir, prs.map((p) => ({ name: `#${p.number} ${p.title}`, ref: p.head.sha })))) {
      console.log(conflicts.length ? `KONFLIKT ${name}: ${conflicts.join(", ")} (ausgelassen)` : `ok       ${name}`);
      if (conflicts.length) conflicted = true;
    }
    symlinkSync(join(root, "node_modules"), join(dir, "node_modules"));
    // Erst bauen: Die Texttabelle eines gemeinsamen Stands ist immer neu.
    const run = (cmd, ...args) => spawnSync(cmd, args, { cwd: dir, stdio: "inherit" }).status ?? 1;
    const build = spawnSync("npm", ["run", "-s", "build"], { cwd: dir, encoding: "utf8" });
    if (build.status !== 0) {
      console.log(`ROT build\n${(build.stdout + build.stderr).slice(-2000)}`);
      return code;
    }
    spawnSync("git", ["add", TEXTS], { cwd: dir });
    const green = run("node", "scripts/gate.mjs", ...(voll ? ["--voll"] : [])) === 0;
    if (green && !conflicted) code = 0;
    return code;
  } finally {
    if (code === 0) spawnSync("git", ["worktree", "remove", "--force", dir], { cwd: root });
    else console.log(`Ordner zum Nachsehen: ${dir}\nAufräumen: git worktree remove --force ${dir}`);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) process.exitCode = main();
