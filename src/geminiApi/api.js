// geminiApi/api.js
import { GoogleGenerativeAI } from "@google/generative-ai";
import asyncHandler from "../utils/asyncHandler.js";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Reusable helper for backend logic
export async function getTitleAndCategoryFromGemini(description) {
    const model = genAI.getGenerativeModel({ model: process.env.GEMINI_MODEL });

    const prompt = `
        You are a complaint classifier for a university portal.
        Based on the complaint description provided, do two things:
        1. Generate a short, clear title for the complaint.
        2. Choose a category ONLY from the following list:
        - security
        - academic
        - infrastructure
        - cleaning
        - other

        Respond with ONLY the following JSON. Do not add any extra explanation or text.
        Don't wrap the JSON in triple backticks.

        Respond strictly in this JSON format:
        {
        "title": "<Short and meaningful title>",
        "category": "<ONE of: security | academic | infrastructure | cleaning | other>"
        }

        Complaint description: ${description}
        
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    try {
        const parsed = JSON.parse(text);
        console.log("Gemini parsed json :", parsed);
        
        return { title: parsed.title, category: parsed.category };
    } catch (err) {
        throw new Error("Failed to extract title/category from Gemini");
    }
}


export const getTitleAndCategory = asyncHandler(async (req, res) => {
    const { description } = req.body;
    if (!description) return res.status(400).json({ message: "Description is required" });

    try {
        const { title, category } = await getTitleAndCategoryFromGemini(description);
        return res.status(200).json({ title, category });
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
});
