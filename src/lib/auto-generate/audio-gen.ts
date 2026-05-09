import { GoogleGenAI } from "@google/genai";
import { put } from "@vercel/blob";
import { convertToWav } from "./wavConverter";

const AUDIO_CONFIG = {
  model: "gemini-1.5-flash",
  voiceName: "Charon",
  audioProfile: "Professional narrator, clear, engaging, slight dramatic pause.",
  directorNote: "Maintain a steady pace. Emphasize keywords.",
  scene: "Explainer video",
  sampleContext: "Educational content about psychology and behavior."
};

function buildPrompt(transcript: string): string {
  return `Read the following transcript based on the audio profile and director's note.

# Audio Profile
${AUDIO_CONFIG.audioProfile}

# Director's note
${AUDIO_CONFIG.directorNote}

## Scene:
${AUDIO_CONFIG.scene}

## Sample Context:
${AUDIO_CONFIG.sampleContext}

## Transcript:
${transcript}`;
}

export async function generateAndUploadSpeech(
  transcript: string, 
  folderName: string, 
  sceneNum: number
): Promise<string> {
  const apiKey = process.env.GOOGLE_GENAI_API_KEY;
  if (!apiKey) throw new Error("GOOGLE_GENAI_API_KEY is not set");

  const ai = new GoogleGenAI(apiKey);

  const response = await ai.getGenerativeModel({ model: AUDIO_CONFIG.model }).generateContentStream({
    contents: [
      {
        role: "user",
        parts: [{ text: buildPrompt(transcript) }],
      },
    ],
    generationConfig: {
      responseModalities: ["audio"],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: {
            voiceName: AUDIO_CONFIG.voiceName,
          },
        },
      },
    },
  });

  const audioParts: Buffer[] = [];

  for await (const chunk of response.stream) {
    const part = chunk.candidates?.[0]?.content?.parts?.[0];
    if (!part?.inlineData) continue;

    const { data = "", mimeType = "" } = part.inlineData;
    const mime = await import("mime");
    const ext = mime.default.getExtension(mimeType);

    if (ext) {
      audioParts.push(Buffer.from(data, "base64"));
    } else {
      audioParts.push(convertToWav(data, mimeType));
    }
  }

  if (audioParts.length === 0) {
    throw new Error("Gemini returned no audio data.");
  }

  const audioBuffer = Buffer.concat(audioParts);
  const fileName = `${folderName}/audio/scene_${String(sceneNum).padStart(2, '0')}.wav`;
  
  const { url } = await put(fileName, audioBuffer, {
    access: 'public',
    addRandomSuffix: false,
  });

  return url;
}
