
import { GoogleGenAI, Modality } from "@google/genai";

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * A helper function to extract base64 data and mimeType from a data URL.
 * @param dataUrl The data URL (e.g., "data:image/png;base64,iVBORw0KGgo...")
 * @returns An object with mimeType and base64 data.
 */
function dataUrlToGeminiPart(dataUrl: string): { mimeType: string; data: string } {
  const match = dataUrl.match(/^data:(.+);base64,(.+)$/);
  if (!match) {
    throw new Error("Invalid data URL format");
  }
  const mimeType = match[1];
  const data = match[2];
  return { mimeType, data };
}

export const enhanceImageWithGemini = async (
  imageDataUrl: string,
  prompt: string
): Promise<string> => {
  try {
    const imagePart = dataUrlToGeminiPart(imageDataUrl);

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              data: imagePart.data,
              mimeType: imagePart.mimeType,
            },
          },
          {
            text: prompt,
          },
        ],
      },
      config: {
        responseModalities: [Modality.IMAGE],
      },
    });

    // Find the image part in the response
    const imageResponsePart = response.candidates?.[0]?.content?.parts?.find(
      (part) => part.inlineData
    );

    if (imageResponsePart && imageResponsePart.inlineData) {
      const { data, mimeType } = imageResponsePart.inlineData;
      return `data:${mimeType};base64,${data}`;
    } else {
      throw new Error("No image was generated in the response.");
    }
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    if (error instanceof Error) {
        // Re-throw a more user-friendly error or the original error
        throw new Error(`Failed to enhance image: ${error.message}`);
    }
    throw new Error("An unexpected error occurred during image enhancement.");
  }
};
