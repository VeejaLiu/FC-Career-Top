import decodePng, { init as initPng } from '@jsquash/png/decode.js';
import webpFactory, { type WebPModule } from '@jsquash/webp/codec/enc/webp_enc.js';
import { initEmscriptenModule } from '@jsquash/webp/utils.js';
import { defaultOptions } from '@jsquash/webp/meta.js';

let encoder: Promise<WebPModule> | undefined;
export async function initializePhotoCodecs(png: WebAssembly.Module, webp: WebAssembly.Module) {
    encoder ||= initEmscriptenModule(webpFactory, webp);
    await Promise.all([initPng(png), encoder]);
}

export async function compressPlayerPhoto(input: Uint8Array): Promise<Uint8Array> {
    if (!encoder) throw new Error('Photo encoder unavailable');
    if (input.byteLength < 32 || input.byteLength > 2 * 1024 * 1024 || input.slice(0, 8).join(',') !== '137,80,78,71,13,10,26,10')
        throw new Error('Invalid source PNG');
    const header = new DataView(input.buffer, input.byteOffset, input.byteLength);
    if (header.getUint32(16) > 1024 || header.getUint32(20) > 1024) throw new Error('Source photo dimensions exceed limit');
    const image = await decodePng(input.slice().buffer);
    const scale = Math.min(1, 256 / Math.max(image.width, image.height));
    const width = Math.max(1, Math.round(image.width * scale));
    const height = Math.max(1, Math.round(image.height * scale));
    const output = new Uint8ClampedArray(width * height * 4);
    // Area sampling with premultiplied alpha preserves hair/transparent edges.
    for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
        const left = x * image.width / width, right = (x + 1) * image.width / width;
        const top = y * image.height / height, bottom = (y + 1) * image.height / height;
        let red = 0, green = 0, blue = 0, alpha = 0, area = 0;
        for (let sy = Math.floor(top); sy < Math.ceil(bottom); sy++) for (let sx = Math.floor(left); sx < Math.ceil(right); sx++) {
            const weight = (Math.min(right, sx + 1) - Math.max(left, sx)) * (Math.min(bottom, sy + 1) - Math.max(top, sy));
            const index = (sy * image.width + sx) * 4;
            const a = image.data[index + 3] / 255 * weight;
            red += image.data[index] * a; green += image.data[index + 1] * a; blue += image.data[index + 2] * a;
            alpha += a; area += weight;
        }
        const index = (y * width + x) * 4;
        if (alpha) { output[index] = red / alpha; output[index + 1] = green / alpha; output[index + 2] = blue / alpha; }
        output[index + 3] = alpha / area * 255;
    }
    const module = await encoder;
    const encoded = module.encode(output, width, height, { ...defaultOptions, quality: 82, method: 4, lossless: 0, alpha_quality: 100 });
    if (!encoded) throw new Error('WebP photo encoding failed');
    return encoded.slice();
}
