// Dateien der Aufnahme: Ausschnitte aus einem laufenden WebM-Video und eine ZIP-Datei ohne Fremdpaket.

/** Anfang eines WebM-Abschnitts („Cluster“). Jeder beginnt mit einem vollständigen Bild, davor lässt sich sauber schneiden. */
const CLUSTER = [0x1f, 0x43, 0xb6, 0x75];
export function clusterAt(bytes: Uint8Array, from = 0): number {
  for (let i = bytes.indexOf(CLUSTER[0], from); i >= 0; i = bytes.indexOf(CLUSTER[0], i + 1)) {
    if (bytes[i + 1] === CLUSTER[1] && bytes[i + 2] === CLUSTER[2] && bytes[i + 3] === CLUSTER[3]) return i;
  }
  return -1;
}

/** Kopf der Videodatei, alles vor dem ersten Abschnitt. */
export function headOf(first: Uint8Array): Uint8Array {
  const at = clusterAt(first);
  return at < 0 ? first : first.subarray(0, at);
}

/** Abspielbarer Ausschnitt: Kopf und alles ab dem ersten vollständigen Abschnitt. */
export function clipFrom(head: Uint8Array, body: Uint8Array): Blob | null {
  const at = clusterAt(body);
  return at < 0 ? null : new Blob([head as BlobPart, body.subarray(at) as BlobPart], { type: "video/webm" });
}

let table: Uint32Array | null = null;
export function crc32(bytes: Uint8Array): number {
  if (!table) {
    table = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      table[n] = c;
    }
  }
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) c = table[(c ^ bytes[i]) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

/** `pack` verkleinert Text; Video und Ton sind es schon. Namen nur in ASCII. */
export interface ZipEntry { name: string; blob: Blob; pack?: boolean }

export async function zipOf(entries: ZipEntry[]): Promise<Blob> {
  const out: BlobPart[] = [];
  const index: BlobPart[] = [];
  let at = 0;
  let indexSize = 0;
  for (const e of entries) {
    const raw = new Uint8Array(await e.blob.arrayBuffer());
    const pack = Boolean(e.pack) && typeof CompressionStream !== "undefined";
    const data = pack ? await new Response(e.blob.stream().pipeThrough(new CompressionStream("deflate-raw"))).blob() : e.blob;
    const name = new TextEncoder().encode(e.name);
    const meta = new DataView(new ArrayBuffer(26));
    meta.setUint16(0, 20, true);
    meta.setUint16(4, pack ? 8 : 0, true);
    meta.setUint16(8, 0x21, true); // 1.1.1980, das früheste gültige Datum
    meta.setUint32(10, crc32(raw), true);
    meta.setUint32(14, data.size, true);
    meta.setUint32(18, raw.length, true);
    meta.setUint16(22, name.length, true);
    const local = new DataView(new ArrayBuffer(4));
    local.setUint32(0, 0x04034b50, true);
    out.push(local, meta, name, data);
    const central = new DataView(new ArrayBuffer(6));
    central.setUint32(0, 0x02014b50, true);
    central.setUint16(4, 20, true);
    const tail = new DataView(new ArrayBuffer(14));
    tail.setUint32(10, at, true);
    index.push(central, meta, tail, name);
    at += 30 + name.length + data.size;
    indexSize += 46 + name.length;
  }
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true);
  end.setUint16(8, entries.length, true);
  end.setUint16(10, entries.length, true);
  end.setUint32(12, indexSize, true);
  end.setUint32(16, at, true);
  return new Blob([...out, ...index, end], { type: "application/zip" });
}
