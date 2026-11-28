import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import zlib from 'zlib';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Generates a crisp flat cobalt (#2563EB) rounded-square extension icon
 * with a solid geometric dispatch mark (stacked frame + forward arrow).
 */
function createPng(size) {
  const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

  const ihdrData = Buffer.alloc(13);
  ihdrData.writeUInt32BE(size, 0);
  ihdrData.writeUInt32BE(size, 4);
  ihdrData.writeUInt8(8, 8);
  ihdrData.writeUInt8(6, 9);
  ihdrData.writeUInt8(0, 10);
  ihdrData.writeUInt8(0, 11);
  ihdrData.writeUInt8(0, 12);

  const ihdrChunk = createChunk('IHDR', ihdrData);

  const scanlineLength = 1 + size * 4;
  const rawData = Buffer.alloc(size * scanlineLength);

  const half = size * 0.45;
  const cornerR = size * 0.22;
  const center = size / 2;

  const isInsideRoundedRect = (px, py, cx, cy, hw, hh, r) => {
    const dx = Math.abs(px - cx);
    const dy = Math.abs(py - cy);
    if (dx > hw || dy > hh) return false;
    if (dx <= hw - r || dy <= hh - r) return true;
    const cx0 = hw - r;
    const cy0 = hh - r;
    return Math.hypot(dx - cx0, dy - cy0) <= r;
  };

  for (let y = 0; y < size; y++) {
    const lineOffset = y * scanlineLength;
    rawData[lineOffset] = 0;
    for (let x = 0; x < size; x++) {
      const pxOffset = lineOffset + 1 + x * 4;
      const nx = x + 0.5;
      const ny = y + 0.5;

      const inTile = isInsideRoundedRect(nx, ny, center, center, half, half, cornerR);
      if (!inTile) {
        rawData[pxOffset] = 0;
        rawData[pxOffset + 1] = 0;
        rawData[pxOffset + 2] = 0;
        rawData[pxOffset + 3] = 0;
        continue;
      }

      // Base flat cobalt fill (#2563EB)
      let r = 37;
      let g = 99;
      let b = 235;

      // Normalized coordinates 0..28 matching BrandMark viewBox
      const u = (nx / size) * 28;
      const v = (ny / size) * 28;

      // Back outline card (x: 6..17, y: 7..17)
      const inBackOuter = u >= 5.5 && u <= 17.5 && v >= 6.5 && v <= 17.5;
      const inBackInner = u >= 7.2 && u <= 15.8 && v >= 8.2 && v <= 15.8;
      if (inBackOuter && !inBackInner) {
        r = 165;
        g = 196;
        b = 250;
      }

      // Front solid frame mask (x: 9.5..22.5, y: 10.5..21.5)
      const inFrontFill = u >= 9.5 && u <= 22.5 && v >= 10.5 && v <= 21.5;
      if (inFrontFill) {
        r = 37;
        g = 99;
        b = 235;
      }

      // Front white border (stroke ~1.8)
      const inFrontBorder = inFrontFill && !(u >= 11.3 && u <= 20.7 && v >= 12.3 && v <= 19.7);
      if (inFrontBorder) {
        r = 255;
        g = 255;
        b = 255;
      }

      // Center horizontal dispatch shaft + chevron arrow
      const onShaft = u >= 13.0 && u <= 18.8 && Math.abs(v - 16.0) <= 0.85;
      const onHeadTop = u >= 16.2 && u <= 19.0 && Math.abs((v - 16.0) + (u - 19.0)) <= 1.0 && v <= 16.2;
      const onHeadBot = u >= 16.2 && u <= 19.0 && Math.abs((v - 16.0) - (u - 19.0)) <= 1.0 && v >= 15.8;

      if (onShaft || onHeadTop || onHeadBot) {
        r = 255;
        g = 255;
        b = 255;
      }

      rawData[pxOffset] = r;
      rawData[pxOffset + 1] = g;
      rawData[pxOffset + 2] = b;
      rawData[pxOffset + 3] = 255;
    }
  }

  const compressedData = zlib.deflateSync(rawData);
  const idatChunk = createChunk('IDAT', compressedData);
  const iendChunk = createChunk('IEND', Buffer.alloc(0));

  return Buffer.concat([signature, ihdrChunk, idatChunk, iendChunk]);
}

function createChunk(type, data) {
  const length = data.length;
  const chunk = Buffer.alloc(8 + length + 4);
  chunk.writeUInt32BE(length, 0);
  chunk.write(type, 4, 4, 'ascii');
  data.copy(chunk, 8);

  const crc = crc32(chunk.subarray(4, 8 + length));
  chunk.writeUInt32BE(crc, 8 + length);
  return chunk;
}

const crcTable = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) {
    c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
  }
  crcTable[n] = c;
}

function crc32(buf) {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc = crcTable[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

const iconsDir = path.resolve(__dirname, '../public/icons');
if (!fs.existsSync(iconsDir)) {
  fs.mkdirSync(iconsDir, { recursive: true });
}

[16, 32, 48, 128].forEach(size => {
  const png = createPng(size);
  fs.writeFileSync(path.join(iconsDir, `icon${size}.png`), png);
  console.log(`Generated icon${size}.png (${size}x${size})`);
});
