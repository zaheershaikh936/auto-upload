import { generateAndUploadImage } from "./image-gen";
import { generateAndUploadSpeech } from "./audio-gen";
import { buildAnimatedSubtitleFrames, } from "./subtitleAnimator";
import { buildTransitionFrames } from "./transition";
import { encodeAndUploadVideo, getDuration, mergeAudioVideo } from "./video-processor";
import { Scene } from "./types";
import sharp from "sharp";

const VIDEO_CONFIG = {
  fps: 30,
  width: 1360,
  height: 768,
  transitionFrames: 15,
};

export async function processProject(
  projectName: string,
  scenes: Scene[],
  onProgress: (status: string) => void
) {
  const folderName = projectName.toLowerCase().replace(/\s+/g, '_');
  
  onProgress("Generating images...");
  const imageUrls = await Promise.all(
    scenes.map(s => generateAndUploadImage(s.visual, folderName, s.sceneNum))
  );

  onProgress("Generating audio...");
  const audioUrls = await Promise.all(
    scenes.map(s => generateAndUploadSpeech(s.narration, folderName, s.sceneNum))
  );

  onProgress("Calculating durations...");
  const durations = await Promise.all(audioUrls.map(url => getDuration(url)));

  onProgress("Building video frames...");
  const allFrames: Buffer[] = [];
  const { width, height, fps, transitionFrames } = VIDEO_CONFIG;

  for (let i = 0; i < scenes.length; i++) {
    const currentScene = scenes[i]!;
    const nextScene = scenes[i + 1];
    const imageUrl = imageUrls[i]!;
    const audioDuration = durations[i]!;

    const imageRes = await fetch(imageUrl);
    const imageBuffer = Buffer.from(await imageRes.arrayBuffer());
    
    // Prepare base image
    const baseJpeg = await sharp(imageBuffer)
      .resize(width, height, { fit: "cover", position: "center" })
      .jpeg({ quality: 90 })
      .toBuffer();

    const totalSceneFrames = Math.round(audioDuration * fps);
    const staticFrames = Math.max(fps, totalSceneFrames - (nextScene ? transitionFrames : 0));

    const animatedFrames = await buildAnimatedSubtitleFrames(
      baseJpeg,
      currentScene.narration,
      width,
      height,
      staticFrames
    );
    allFrames.push(...animatedFrames);

    if (nextScene) {
      const nextImageUrl = imageUrls[i + 1]!;
      const nextImageRes = await fetch(nextImageUrl);
      const nextImageBuffer = Buffer.from(await nextImageRes.arrayBuffer());
      const nextBaseJpeg = await sharp(nextImageBuffer)
        .resize(width, height, { fit: "cover", position: "center" })
        .jpeg({ quality: 90 })
        .toBuffer();

      const fade = await buildTransitionFrames(baseJpeg, nextBaseJpeg, transitionFrames, width, height);
      allFrames.push(...fade);
    }
  }

  onProgress("Encoding video...");
  const videoUrl = await encodeAndUploadVideo(allFrames, folderName, "video/video.mp4", fps);

  onProgress("Merging audio and video...");
  const finalUrl = await mergeAudioVideo(videoUrl, audioUrls, folderName, "final-video/final.mp4");

  onProgress("Project completed!");
  return finalUrl;
}
