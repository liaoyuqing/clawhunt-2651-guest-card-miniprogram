/**
 * 生成示例用的虚构企业 logo（96x96 PNG）。
 * 只依赖 Node 内置 zlib，纯像素绘制：品牌底色 + 两道白色斜向条纹。
 * 生成的图是交付物的一部分，正常提交；本脚本用于说明来源并可重跑。
 */
import { deflateSync } from 'node:zlib';
import { writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname } from 'node:path';

const SIZE = 96;

const BRANDS = [
  { file: 'hailan.png', rgb: [27, 95, 224] },
  { file: 'qingqiao.png', rgb: [14, 159, 142] },
  { file: 'beizhi.png', rgb: [217, 115, 26] },
  { file: 'chengchuan.png', rgb: [109, 70, 196] },
];

const crcTable = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) {
    crc = crcTable[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length, 0);
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body), 0);
  return Buffer.concat([length, body, crc]);
}

function encodePng(width, height, pixels) {
  const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 2;
  const raw = Buffer.alloc((width * 3 + 1) * height);
  for (let y = 0; y < height; y += 1) {
    const rowStart = y * (width * 3 + 1);
    raw[rowStart] = 0;
    pixels.copy(raw, rowStart + 1, y * width * 3, (y + 1) * width * 3);
  }
  return Buffer.concat([
    signature,
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

function drawMark(rgb) {
  const pixels = Buffer.alloc(SIZE * SIZE * 3);
  for (let y = 0; y < SIZE; y += 1) {
    for (let x = 0; x < SIZE; x += 1) {
      const diagonal = x + y;
      const onBar = Math.abs(diagonal - 84) <= 4 || Math.abs(diagonal - 116) <= 4;
      const [r, g, b] = onBar ? [255, 255, 255] : rgb;
      const offset = (y * SIZE + x) * 3;
      pixels[offset] = r;
      pixels[offset + 1] = g;
      pixels[offset + 2] = b;
    }
  }
  return pixels;
}

const outDir = fileURLToPath(new URL('../miniprogram/assets/logos/', import.meta.url));
mkdirSync(outDir, { recursive: true });
for (const brand of BRANDS) {
  const png = encodePng(SIZE, SIZE, drawMark(brand.rgb));
  writeFileSync(outDir + brand.file, png);
  process.stdout.write('logo ' + brand.file + ' bytes=' + png.length + '\n');
}
