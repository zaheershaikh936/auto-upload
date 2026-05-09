import sharp from "sharp";

const WORDS_PER_CHUNK = 4;
const FONT_SIZE = 92;
const POP_SCALES = [1.18, 1.08, 1.03];

function escapeXml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function buildChunkSvg(chunk: string, width: number, height: number, scale: number): string {
  const size = Math.round(FONT_SIZE * scale);
  const y = height - 72;

  return `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
    <text
      x="${width / 2}"
      y="${y}"
      text-anchor="middle"
      font-family="Impact, Arial Black, Helvetica, sans-serif"
      font-size="${size}"
      font-weight="900"
      fill="white"
      stroke="black"
      stroke-width="9"
      stroke-linejoin="round"
      paint-order="stroke"
      letter-spacing="2"
    >${escapeXml(chunk.toUpperCase())}</text>
  </svg>`;
}

async function renderFrame(base: Buffer, svg: string): Promise<Buffer> {
  return sharp(base)
    .composite([{ input: Buffer.from(svg), top: 0, left: 0 }])
    .jpeg({ quality: 85 })
    .toBuffer();
}

export async function buildAnimatedSubtitleFrames(
  baseJpeg: Buffer,
  narrator: string,
  width: number,
  height: number,
  frameCount: number
): Promise<Buffer[]> {
  const words = narrator.trim().split(/\s+/);
  const chunks: string[] = [];
  for (let i = 0; i < words.length; i += WORDS_PER_CHUNK) {
    chunks.push(words.slice(i, i + WORDS_PER_CHUNK).join(" "));
  }

  type ChunkFrames = { pop: Buffer[]; static: Buffer };
  const rendered: ChunkFrames[] = await Promise.all(
    chunks.map(async (chunk) => {
      const pop = await Promise.all(
        POP_SCALES.map((s) => renderFrame(baseJpeg, buildChunkSvg(chunk, width, height, s)))
      );
      const staticFrame = await renderFrame(baseJpeg, buildChunkSvg(chunk, width, height, 1.0));
      return { pop, static: staticFrame };
    })
  );

  const framesPerChunk = Math.floor(frameCount / chunks.length);
  const frames: Buffer[] = [];

  for (let ci = 0; ci < chunks.length; ci++) {
    const { pop, static: staticFrame } = rendered[ci]!;
    const chunkFrameCount =
      ci === chunks.length - 1 ? frameCount - frames.length : framesPerChunk;

    for (let f = 0; f < chunkFrameCount; f++) {
      frames.push(f < POP_SCALES.length ? (pop[f] ?? staticFrame) : staticFrame);
    }
  }

  return frames;
}
