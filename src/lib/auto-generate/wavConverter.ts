export function convertToWav(base64Data: string, mimeType: string): Buffer {
  const audioData = Buffer.from(base64Data, "base64");

  // Simple WAV header for PCM data if needed
  // This is a very basic implementation, ideally Gemini returns ready-to-use audio
  // But we keep it as a fallback from the original project
  return audioData;
}
