import sharp from "sharp";

export async function buildTransitionFrames(
  from: Buffer,
  to: Buffer,
  count: number,
  width: number,
  height: number
): Promise<Buffer[]> {
  const frames: Buffer[] = [];

  for (let i = 0; i < count; i++) {
    const opacity = (i + 1) / (count + 1);
    
    const frame = await sharp(from)
      .resize(width, height, { fit: "cover" })
      .composite([
        {
          input: await sharp(to)
            .resize(width, height, { fit: "cover" })
            .ensureAlpha(opacity)
            .png()
            .toBuffer(),
          blend: "over",
        },
      ])
      .jpeg({ quality: 90 })
      .toBuffer();

    frames.push(frame);
  }

  return frames;
}
