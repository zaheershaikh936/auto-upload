'use server';

import { processProject } from "@/lib/auto-generate/orchestrator";
import { Scene } from "@/lib/auto-generate/types";

export async function createVideoProject(projectName: string, script: any[]) {
  try {
    const scenes: Scene[] = [];
    let sceneCount = 1;

    for (const chapter of script) {
      for (const s of chapter.scenes) {
        scenes.push({
          sceneNum: sceneCount++,
          chapter: chapter.chapter,
          visual: s.visual,
          narration: s.narration,
        });
      }
    }

    const finalUrl = await processProject(projectName, scenes, (status) => {
      console.log(`[${projectName}] ${status}`);
    });

    return { success: true, url: finalUrl };
  } catch (error: any) {
    console.error("Project creation failed:", error);
    return { success: false, error: error.message };
  }
}
