declare module '*.md'

/** The parts of the Cloudflare bindings that src/lib/bindings.ts gives out. */
declare module 'cloudflare:workers' {
  type ImageTransformer = {
    transform(options: { width: number; height: number; fit: 'scale-down' }): ImageTransformer
    output(options: { format: 'image/png' }): Promise<{ response(): Response }>
  }

  export const env: {
    LOGOS: {
      put(
        key: string,
        value: ArrayBuffer,
        options: { httpMetadata: { contentType: string } },
      ): Promise<unknown>
    }
    IMAGES: {
      /** SVG images have no size. */
      info(
        stream: ReadableStream<Uint8Array>,
      ): Promise<{ format: string; width?: number; height?: number }>
      input(stream: ReadableStream<Uint8Array>): ImageTransformer
    }
  }
}
