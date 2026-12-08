import {readFile} from 'node:fs/promises';
let ready;
export async function nodePhotoEncoder(){
  ready ||= (async()=>{
    const codec=await import('../../src/worker/photo-webp.ts');
    await codec.initializePhotoCodecs(
      await WebAssembly.compile(await readFile(new URL(import.meta.resolve('@jsquash/png/codec/pkg/squoosh_png_bg.wasm')))),
      await WebAssembly.compile(await readFile(new URL(import.meta.resolve('@jsquash/webp/codec/enc/webp_enc.wasm')))),
    );
    return codec.compressPlayerPhoto;
  })();
  return ready;
}
