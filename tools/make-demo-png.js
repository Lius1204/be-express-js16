// Tao file PNG that 2x2 (77 byte) de demo upload bang curl ma khong can tim anh nao tren may.
// Chay: node tools/make-demo-png.js  ->  tao anh-demo.png cung folder
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

function makePng() {
  const chunk = (type, data) => {
    const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
    const length = Buffer.alloc(4);
    length.writeUInt32BE(data.length);
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(zlib.crc32(body));
    return Buffer.concat([length, body, crc]);
  };
  const header = Buffer.alloc(13);
  header.writeUInt32BE(2, 0);
  header.writeUInt32BE(2, 4);
  header[8] = 8;
  header[9] = 2;
  const pixels = Buffer.from([0, 255, 0, 0, 0, 255, 0, 0, 0, 0, 255, 255, 255, 255]);
  const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  return Buffer.concat([signature, chunk('IHDR', header), chunk('IDAT', zlib.deflateSync(pixels)), chunk('IEND', Buffer.alloc(0))]);
}

const out = path.join(__dirname, '..', 'anh-demo.png');
fs.writeFileSync(out, makePng());
console.log(`da tao ${out} (${fs.statSync(out).size} byte)`);
