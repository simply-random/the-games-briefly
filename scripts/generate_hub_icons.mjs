import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

// Minimal zero-dependency RGBA PNG encoder for crisp Hub PWA icons
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
  }
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function encodePng(width, height, rgba) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (stride + 1)] = 0;
    rgba.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  }
  const compressed = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    sig,
    chunk('IHDR', ihdr),
    chunk('IDAT', compressed),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

function renderHubIcon(size, maskable = false) {
  const buf = Buffer.alloc(size * size * 4);
  const pad = maskable ? size * 0.2 : size * 0.14;
  const gap = size * 0.08;
  const tile = (size - pad * 2 - gap) / 2;
  const tiles = [
    { x: pad, y: pad, rgb: [245, 158, 11] },
    { x: pad + tile + gap, y: pad, rgb: [34, 197, 94] },
    { x: pad, y: pad + tile + gap, rgb: [56, 189, 248] },
    { x: pad + tile + gap, y: pad + tile + gap, rgb: [168, 85, 247] },
  ];
  const r = tile * 0.22;

  function inRoundedRect(px, py, rx, ry, rw, rh, rad) {
    const cx = Math.max(rx + rad, Math.min(px, rx + rw - rad));
    const cy = Math.max(ry + rad, Math.min(py, ry + rh - rad));
    const dx = px - cx;
    const dy = py - cy;
    return dx * dx + dy * dy <= rad * rad;
  }

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let rgb = [15, 23, 42];
      for (const t of tiles) {
        if (inRoundedRect(x, y, t.x, t.y, tile, tile, r)) {
          rgb = t.rgb;
          break;
        }
      }
      const off = (y * size + x) * 4;
      buf[off] = rgb[0];
      buf[off + 1] = rgb[1];
      buf[off + 2] = rgb[2];
      buf[off + 3] = 255;
    }
  }
  return encodePng(size, size, buf);
}

const outDir = path.resolve(process.cwd(), 'hub/public');
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'apple-touch-icon.png'), renderHubIcon(180, false));
fs.writeFileSync(path.join(outDir, 'icon-192.png'), renderHubIcon(192, false));
fs.writeFileSync(path.join(outDir, 'icon-512.png'), renderHubIcon(512, false));
fs.writeFileSync(path.join(outDir, 'icon-maskable-512.png'), renderHubIcon(512, true));
console.log('Generated Hub PWA PNG icons in hub/public/');
