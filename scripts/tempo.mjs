#!/usr/bin/env node
// Tempo: Wie lange braucht ein Pull Request vom Öffnen bis zur Übernahme und bis live? Nur lesen, ändert nichts.
//   npm run -s tempo            alle Pull Requests
// "aktiv" zieht Pausen ab: Zeiten von mindestens einer Stunde, in denen auf keinem Zweig etwas gespeichert wurde.
// "Nacharbeit" zählt Commits nach dem Öffnen (ohne Zusammenführungen), ein Näherungswert für Rückgaben der Prüfer.
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";

export const LIMIT_OPEN = 4;
const HOUR = 3600e3;

/** Pausen zwischen Zeitstempeln (ms, beliebige Reihenfolge), die mindestens `min` dauern. */
export function pauses(times, min = HOUR) {
  const t = [...times].sort((a, b) => a - b);
  return t.slice(1).flatMap((x, i) => (x - t[i] >= min ? [[t[i], x]] : []));
}

/** Dauer von a bis b ohne die Pausen, in Minuten. */
export function activeMinutes(a, b, gaps) {
  const idle = gaps.reduce((sum, [s, e]) => sum + Math.max(0, Math.min(e, b) - Math.max(s, a)), 0);
  return Math.round((b - a - idle) / 60e3);
}

export function median(list) {
  const s = [...list].sort((a, b) => a - b);
  return s.length === 0 ? null : s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2;
}

function main() {
  const git = (...a) => execFileSync("git", a, { encoding: "utf8" }).trim();
  const repo = /github\.com[/:]([^/]+\/[^/]+?)(?:\.git)?$/.exec(git("remote", "get-url", "origin"))?.[1] ?? "mxneuberger-star/kronmark";
  const api = (path) => JSON.parse(execFileSync("gh", ["api", path], { encoding: "utf8", maxBuffer: 64e6 }));
  git("fetch", "-q", "origin", "+refs/heads/*:refs/remotes/origin/*");
  const pulls = [];
  for (let page = 1; ; page++) {
    const part = api(`repos/${repo}/pulls?state=all&per_page=100&page=${page}`);
    pulls.push(...part);
    if (part.length < 100) break;
  }
  pulls.sort((a, b) => a.number - b.number);
  // Cloud-Kopien haben eine gekürzte Historie, das ergäbe falsche Pausen: bis vor den ersten Pull Request nachladen.
  if (git("rev-parse", "--is-shallow-repository") === "true" && pulls[0]) git("fetch", "-q", `--shallow-since=${new Date(Date.parse(pulls[0].created_at) - 24 * HOUR).toISOString()}`, "origin", "+refs/heads/*:refs/remotes/origin/*");
  const now = Date.now();
  const saved = git("log", "--remotes=origin", "--format=%ct").split("\n").map((s) => Number(s) * 1000);
  const gaps = pauses([...saved, now]);
  // Veröffentlichungen nennen ihren Stand: "Deploy Kronmark Pages (main a110bd3)"
  const deploys = git("log", "origin/gh-pages", "--reverse", "--format=%ct %s").split("\n").flatMap((l) => {
    const m = /^(\d+) .*\(main ([0-9a-f]{7,})\)/.exec(l);
    return m ? [{ at: Number(m[1]) * 1000, sha: m[2] }] : [];
  });
  const contains = (sha, inSha) => { try { git("merge-base", "--is-ancestor", sha, inSha); return true; } catch { return false; } };
  const done = [];
  const rows = pulls.filter((p) => p.merged_at || p.state === "open").map((p) => {
    const from = Date.parse(p.created_at), to = p.merged_at ? Date.parse(p.merged_at) : now;
    const minutes = activeMinutes(from, to, gaps);
    if (p.merged_at) done.push(minutes);
    const live = p.merged_at && deploys.find((d) => contains(p.merge_commit_sha, d.sha));
    const rework = api(`repos/${repo}/pulls/${p.number}/commits?per_page=100`).filter((c) => c.parents.length < 2 && Date.parse(c.commit.committer.date) > from).length;
    return `#${String(p.number).padEnd(4)}${(p.merged_at ? "übernommen" : "offen").padEnd(12)}${String(minutes).padStart(6)} min  ${(live ? `${activeMinutes(from, live.at, gaps)} min` : "-").padStart(9)}  ${String(rework).padStart(3)}  ${p.title.slice(0, 60)}`;
  });
  const open = pulls.filter((p) => p.state === "open").length;
  console.log(`PR   Stand         aktiv    bis live  Nacharbeit\n${rows.join("\n")}`);
  console.log(`\nMedian bis zur Übernahme: ${median(done)} min aktiv (${done.length} übernommen, letzte fünf ${median(done.slice(-5))} min)`);
  console.log(`Offen: ${open} von höchstens ${LIMIT_OPEN}${open > LIMIT_OPEN ? ". Erst prüfen und übernehmen, nichts Neues beginnen." : ""}`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  try {
    main();
  } catch (e) {
    console.error(`NICHT MESSBAR: ${e.code === "ENOENT" ? "gh oder git fehlt" : String(e.stderr || e.message).trim().split("\n")[0]}`);
    process.exitCode = 2;
  }
}
