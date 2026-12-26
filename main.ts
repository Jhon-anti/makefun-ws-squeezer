import { closeSync, fstatSync, openSync, readdirSync, readSync, writeSync } from "node:fs";

export function squeezeInPlace(buf: Uint8Array): Uint8Array {
  const n = buf.length;
  if (n === 0) return buf;
  let w = 0;
  let i = 0;
  let hasContent = 0;
  while (i < n) {
    let b = buf[i];
    if (b > 32) {
      hasContent = 1;
      if (w === i) {
        do {
          i++;
        } while (i < n && buf[i] > 32);
        w = i;
      } else {
        do {
          buf[w++] = b;
          i++;
        } while (i < n && (b = buf[i]) > 32);
      }
    } else if (b === 32 || b === 9) {
      do {
        i++;
      } while (i < n && ((b = buf[i]) === 32 || b === 9));
      if (i < n && b !== 10 && hasContent) {
        buf[w++] = 32;
      }
    } else if (b === 10) {
      buf[w++] = 10;
      hasContent = 0;
      i++;
    } else {
      buf[w++] = b;
      hasContent = 1;
      i++;
    }
  }
  return buf.subarray(0, w);
}

const name = readdirSync("/input")[0];
const inFd = openSync("/input/" + name, "r");
const size = fstatSync(inFd).size;
const raw = new Uint8Array(size);
let off = 0;
while (off < size) {
  const r = readSync(inFd, raw, off, size - off, null);
  if (r === 0) break;
  off += r;
}
closeSync(inFd);

const out = squeezeInPlace(off === size ? raw : raw.subarray(0, off));
const outFd = openSync("/output/" + name.slice(0, -3) + ".out", "w");
let pos = 0;
while (pos < out.length) {
  pos += writeSync(outFd, out, pos, out.length - pos);
}
closeSync(outFd);
