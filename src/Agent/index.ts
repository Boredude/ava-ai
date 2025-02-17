import { GoogleGenerativeAI } from "@google/generative-ai";
import logger from "../config/logger";
import { geminiApiKeys } from "../secret";
import { handleError } from "../utils";
import { readFileSync } from "fs";
import { ISchema } from "./schema/schema";


export async function run(schema: ISchema, prompt: string, imagePath?: string): Promise<any> {
    let currentApiKeyIndex = 0;  
    let geminiApiKey = geminiApiKeys[currentApiKeyIndex];

    if (!geminiApiKey) {
        logger.error("No Gemini API key available.");
        return "No API key available.";
    }
    const generationConfig = {
        responseMimeType: "application/json",
        responseSchema: schema,
    };

    const googleAI = new GoogleGenerativeAI(geminiApiKey);
    const model = googleAI.getGenerativeModel({
        model: "gemini-1.5-flash",
        generationConfig,
    });

    let image;
    if (imagePath) {
        image = {
            inlineData: {
              data: Buffer.from(readFileSync(imagePath)).toString("base64"),
              mimeType: "image/png",
            },
          };
    }

    try {
        const modelInput = image ? [prompt, image] : prompt;
        const result = await model.generateContent(modelInput);

        if (!result || !result.response) {
            logger.info("No response received from the AI model. || Service Unavailable");
            return "Service unavailable!";
        }

        const responseText = result.response.text();
        const data = JSON.parse(responseText);

        return data;

    } catch (error) {
        await handleError(error, currentApiKeyIndex, schema, prompt, run);
    }
}
