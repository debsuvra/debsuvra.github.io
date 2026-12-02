import { crc32, deflateSync } from 'node:zlib';

/** Build-time encoder for 8-bit RGB PNG images, used for the figures' static frames. */
export function encodePng(width: number, height: number, rgb: Uint8Array): Uint8Array<ArrayBuffer> {
  const stride = width * 3;
  if (rgb.length !== stride * height) throw new Error('Pixel buffer does not match the image size');
  // Paeth filter on every row; it suits smooth gradients.
  const filtered = new Uint8Array((stride + 1) * height);
  for (let row = 0; row < height; row++) {
    const out = row * (stride + 1);
    filtered[out] = 4;
    for (let index = 0; index < stride; index++) {
      const current = rgb[row * stride + index];
      const left = index >= 3 ? rgb[row * stride + index - 3] : 0;
      const up = row > 0 ? rgb[(row - 1) * stride + index] : 0;
      const corner = row > 0 && index >= 3 ? rgb[(row - 1) * stride + index - 3] : 0;
      const estimate = left + up - corner;
      const distances = [Math.abs(estimate - left), Math.abs(estimate - up), Math.abs(estimate - corner)];
      const predictor = distances[0] <= distances[1] && distances[0] <= distances[2] ? left : distances[1] <= distances[2] ? up : corner;
      filtered[out + 1 + index] = (current - predictor) & 0xff;
    }
  }

  const header = new Uint8Array(13);
  const view = new DataView(header.buffer);
  view.setUint32(0, width);
  view.setUint32(4, height);
  header.set([8, 2, 0, 0, 0], 8);

  const chunks = [chunk('IHDR', header), chunk('IDAT', deflateSync(filtered, { level: 9 })), chunk('IEND', new Uint8Array())];
  const signature = [137, 80, 78, 71, 13, 10, 26, 10];
  const output = new Uint8Array(signature.length + chunks.reduce((sum, part) => sum + part.length, 0));
  output.set(signature);
  let offset = signature.length;
  for (const part of chunks) {
    output.set(part, offset);
    offset += part.length;
  }
  return output;
}

function chunk(type: string, data: Uint8Array) {
  const out = new Uint8Array(12 + data.length);
  const view = new DataView(out.buffer);
  view.setUint32(0, data.length);
  const typed = new TextEncoder().encode(type);
  out.set(typed, 4);
  out.set(data, 8);
  view.setUint32(8 + data.length, crc32(out.subarray(4, 8 + data.length)));
  return out;
}
