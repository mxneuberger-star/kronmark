// Findet den Link in den Testmodus. Aufruf: npx tsx scripts/testlink.mts <Stichwort>, ohne Stichwort alle Ereignisse. Weitere Angaben: docs/testmodus.md
import { DEFAULT_SPEC, specQuery, testEvents } from "../src/game/testMode";

const word = process.argv.slice(2).join(" ").toLowerCase();
const hits = testEvents().filter((e) => `${e.id} ${e.group} ${e.title}`.toLowerCase().includes(word));
for (const e of hits) console.log(`${e.group}: ${e.title}\n  https://mxneuberger-star.github.io/kronmark/${specQuery({ ...DEFAULT_SPEC, mode: "ereignis", event: e.id })}`);
if (!hits.length) console.log("Kein Ereignis gefunden.");
