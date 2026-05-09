import { InferenceClient } from "@huggingface/inference";
import { put } from "@vercel/blob";

const client = new InferenceClient(process.env.HUGGING_FACE_TOKEN || process.env.HF_TOKEN);

export async function generateAndUploadImage(
  prompt: string, 
  folderName: string, 
  sceneNum: number
): Promise<string> {
  try {
    const result = await client.textToImage({
      model: "black-forest-labs/FLUX.1-schnell",
      provider: "hf-inference",
      inputs: prompt,
      parameters: { 
        num_inference_steps: 4,
        // @ts-ignore
        width: 1360,
        height: 768
      },
    }, {
      outputType: "blob"
    });

    let blob: Blob;
    if (typeof result === "string") {
      const response = await fetch(result);
      blob = await response.blob();
    } else {
      blob = result as Blob;
    }

    const fileName = `${folderName}/image/scene_${String(sceneNum).padStart(2, '0')}.png`;
    const { url } = await put(fileName, blob, {
      access: 'public',
      addRandomSuffix: false,
    });

    return url;
  } catch (err) {
    console.error("Image generation failed:", err);
    throw err;
  }
}
