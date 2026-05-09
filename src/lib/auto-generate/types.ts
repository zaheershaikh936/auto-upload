export interface Scene {
  sceneNum: number;
  chapter?: string;
  visual: string;
  narration: string;
}

export interface VideoScript {
  timestamp: string;
  chapter: string;
  scenes: {
    visual: string;
    narration: string;
  }[];
}

export interface ProjectState {
  projectName: string;
  folderName: string;
  scenes: Scene[];
}
