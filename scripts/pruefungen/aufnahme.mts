// Aufnahme der Partie: Die Datei, die ein Spieler verschickt, lässt sich öffnen, und ein Ausschnitt beginnt mit einem vollständigen Bild.
import { inflateRawSync } from "node:zlib";
import { clipFrom, crc32, headOf, zipOf } from "../../src/lib/recorder/recorderFile";

type Check = (name: string, ok: boolean, detail?: string) => void;

export default async function (check: Check) {
  check("AUFNAHME Prüfsumme stimmt mit dem ZIP-Standard", crc32(new TextEncoder().encode("123456789")) === 0xcbf43926);

  const text = "Der Ritter läuft komisch. ".repeat(40);
  const zip = Buffer.from(await (await zipOf([{ name: "a.json", blob: new Blob([text]), pack: true }, { name: "n/v.webm", blob: new Blob([new Uint8Array([1, 2, 3])]) }])).arrayBuffer());
  const end = zip.length - 22;
  let at = zip.readUInt32LE(end + 16);
  const got: string[] = [];
  for (let i = 0; i < zip.readUInt16LE(end + 10); i++) {
    const packed = zip.readUInt32LE(at + 20), nameLen = zip.readUInt16LE(at + 28), local = zip.readUInt32LE(at + 42);
    const data = zip.subarray(local + 30 + nameLen, local + 30 + nameLen + packed);
    const raw = zip.readUInt16LE(at + 10) === 8 ? inflateRawSync(data) : data;
    got.push(zip.toString("utf8", at + 46, at + 46 + nameLen) + ":" + (crc32(raw) === zip.readUInt32LE(at + 16) && raw.length === zip.readUInt32LE(at + 24)));
    at += 46 + nameLen;
  }
  check("AUFNAHME ZIP enthält beide Dateien unversehrt", got.join() === "a.json:true,n/v.webm:true" && at === end, got.join());

  const cluster = [0x1f, 0x43, 0xb6, 0x75];
  const head = headOf(new Uint8Array([9, 9, ...cluster, 5]));
  const clip = clipFrom(head, new Uint8Array([7, 0x1f, 7, ...cluster, 8]));
  check("AUFNAHME Ausschnitt ist Kopf plus erster ganzer Abschnitt", clip !== null && Buffer.from(await clip.arrayBuffer()).equals(Buffer.from([9, 9, ...cluster, 8])) && clipFrom(head, new Uint8Array([1, 2])) === null);
}
