import pngWasm from '@jsquash/png/codec/pkg/squoosh_png_bg.wasm';
import webpWasm from '@jsquash/webp/codec/enc/webp_enc.wasm';
import { initializePhotoCodecs, compressPlayerPhoto } from './photo-webp';

let ready: Promise<void> | undefined;
export async function encodePlayerPhoto(bytes: Uint8Array) {
    ready ||= initializePhotoCodecs(pngWasm, webpWasm);
    await ready;
    return compressPlayerPhoto(bytes);
}
