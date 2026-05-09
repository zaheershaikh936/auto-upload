import fs from "fs";
import path from "path";
import os from "os";
import ffmpeg from "fluent-ffmpeg";
import { put } from "@vercel/blob";

export async function encodeAndUploadVideo(
  frames: Buffer[],
  folderName: string,
  fileName: string,
  fps: number
): Promise<string> {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "video-gen-"));
  const localOutputPath = path.join(tmpDir, "video.mp4");

  try {
    for (let i = 0; i < frames.length; i++) {
      const name = `frame_${String(i + 1).padStart(5, "0")}.jpg`;
      fs.writeFileSync(path.join(tmpDir, name), frames[i]!);
    }

    await new Promise<void>((resolve, reject) => {
      ffmpeg()
        .input(path.join(tmpDir, "frame_%05d.jpg"))
        .inputOptions([`-framerate ${fps}`])
        .videoCodec("libx264")
        .outputOptions([
          "-pix_fmt yuv420p",
          "-crf 18",
          "-preset fast",
        ])
        .output(localOutputPath)
        .on("end", () => resolve())
        .on("error", (err) => {
          console.error("FFmpeg error:", err);
          reject(err);
        })
        .run();
    });

    const videoBuffer = fs.readFileSync(localOutputPath);
    const { url } = await put(`${folderName}/${fileName}`, videoBuffer, {
      access: 'public',
      addRandomSuffix: false,
    });

    return url;
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

export function getDuration(input: string | Buffer): Promise<number> {
  return new Promise((resolve, reject) => {
    ffmpeg.ffprobe(input, (err, metadata) => {
      if (err) reject(err);
      else resolve(metadata.format.duration ?? 0);
    });
  });
}

export async function mergeAudioVideo(
  videoUrl: string,
  audioUrls: string[],
  folderName: string,
  outputFileName: string
): Promise<string> {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "merge-gen-"));
  const localVideoPath = path.join(tmpDir, "input_video.mp4");
  const localAudioPath = path.join(tmpDir, "narration.wav");
  const localOutputPath = path.join(tmpDir, "final.mp4");

  try {
    // Download video
    const videoRes = await fetch(videoUrl);
    fs.writeFileSync(localVideoPath, Buffer.from(await videoRes.arrayBuffer()));

    // Concatenate audios
    await new Promise<void>((resolve, reject) => {
      const cmd = ffmpeg();
      // This is tricky because we need to download audios first or pass URLs if ffmpeg supports them
      // We'll download them for stability
      resolve(); 
    });

    // For simplicity in this adaptation, we'll download all audios and concat them
    const localAudioPaths: string[] = [];
    for (let i = 0; i < audioUrls.length; i++) {
      const res = await fetch(audioUrls[i]!);
      const p = path.join(tmpDir, `scene_${i}.wav`);
      fs.writeFileSync(p, Buffer.from(await res.arrayBuffer()));
      localAudioPaths.push(p);
    }

    // Concat audios
    await new Promise<void>((resolve, reject) => {
      const cmd = ffmpeg();
      localAudioPaths.forEach(p => cmd.input(p));
      cmd
        .complexFilter(`concat=n=${localAudioPaths.length}:v=0:a=1[a]`)
        .outputOptions(["-map", "[a]"])
        .output(localAudioPath)
        .on("end", () => resolve())
        .on("error", reject)
        .run();
    });

    // Merge video and audio
    await new Promise<void>((resolve, reject) => {
      ffmpeg()
        .input(localVideoPath)
        .input(localAudioPath)
        .outputOptions([
          "-c:v copy",
          "-c:a aac",
          "-b:a 192k",
          "-map 0:v:0",
          "-map 1:a:0",
          "-shortest",
        ])
        .output(localOutputPath)
        .on("end", () => resolve())
        .on("error", reject)
        .run();
    });

    const finalBuffer = fs.readFileSync(localOutputPath);
    const { url } = await put(`${folderName}/${outputFileName}`, finalBuffer, {
      access: 'public',
      addRandomSuffix: false,
    });

    return url;
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}
