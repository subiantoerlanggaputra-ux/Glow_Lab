import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "10mb" }));

// Initialize GoogleGenAI lazily as instructed by SDK and API guidelines
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey && apiKey !== "MY_GEMINI_API_KEY") {
      aiClient = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });
    }
  }
  return aiClient;
}

// Default skin analysis data matching the images exactly as a reference
const sampleAnalysisData = {
  clarityScore: 92,
  skinScore: 84,
  skinType: "Combination Skin",
  skinTypeDesc: "Highly active sebaceous glands in the T-zone with moderate moisture retention on cheeks.",
  badges: ["Hydrated", "Balanced pH"],
  acneSeverity: "Mild",
  acneSeverityLevel: 1, // out of 4
  acneSeverityDesc: "Isolated non-inflammatory congestion detected on the chin area. Barrier function remains strong.",
  primaryConcerns: [
    { title: "Congested Pores", desc: "Localized around the chin and nose wings." },
    { title: "Barrier Sensitivity", desc: "Slight reactivity detected in the lower cheek region." }
  ],
  hotspots: [
    { id: "sebum", title: "T-Zone Sebum", top: 15, left: 45, color: "primary" },
    { id: "inflammation", title: "Inflammation", top: 45, left: 25, color: "secondary" },
    { id: "congestion", title: "Congestion", top: 80, left: 50, color: "error" }
  ],
  insights: [
    {
      id: "sebum",
      title: "Sebum Regulation",
      desc: "Your T-zone shows a 14% increase in lipid production compared to your baseline 30 days ago. This correlates with environmental humidity shifts.",
      suggestion: "Introduce a Niacinamide-based serum in the AM routine.",
      icon: "biotech"
    },
    {
      id: "barrier",
      title: "Barrier Integrity",
      desc: "Transepidermal water loss (TEWL) is within optimal ranges. Your moisture barrier is effectively shielding against external pollutants.",
      suggestion: "Continue with Ceramides to maintain current protection.",
      icon: "shield_with_heart"
    },
    {
      id: "cell",
      title: "Cell Turnover",
      desc: "Detected micro-textures indicate a slight slowing in natural desquamation around the jawline, leading to minor congestion.",
      suggestion: "Gentle chemical exfoliation (Lactic Acid) twice weekly.",
      icon: "opacity"
    }
  ],
  morningRoutine: [
    {
      step: "STEP 01",
      title: "Cleanse",
      desc: "Remove overnight impurities while preserving your lipid barrier.",
      ingredient: "Glycerin-based",
      suitability: 98,
      icon: "waves",
      imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuDjyHJcV-twFeZtbqMVRqKO6ym2i36PG1T6yRV20xIQryFTjVkn8sVUi5Pn1xbq7q-bZF-ldMbMLgJshmWrUtALYXaL4ytniDigUXgS7pz1TQpRdzWD3Hw9NT9XcE7ylsH-J67jKJZfH1j7ZBPl2hS65E0ZxZk1dkSPK9WmuMStlAj7DrzLKe1QoHrPZXhYzGh7JxifCke91ocd37wKBHqXsA71MZw9txXoPJU01FYaBZhua8QeHrSZd5UWBFASqHCzhJSgxdZPkszj"
    },
    {
      step: "STEP 02",
      title: "Treat",
      desc: "Antioxidant protection against environmental stressors.",
      tags: ["Vitamin C (10%)", "Niacinamide"],
      suitability: 92,
      icon: "science",
      imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuB7TB2jsgG2GfchTcz7tSLYr5JnxeCCSwLvGkEtHIP0IwgCoXjeRvUgWFebun7wPsiIiNYeXEs0u22St4vfeaCCeQn1-aH0GMvU1HNHdADRVu-cW5qenkpCvuhhoui9yXZ7dUqwkCPSKUzZ98EK9-Ik4fPQ0ZhkVp-swKdZkIkv6SzGDwB6dH6ILgu6lWfTrbjLaD7RkcIzxwrDpXSKNugBQ5CWMnREQSaN_HhZmmIwOBxpy05biJHXdkK9SnWjFX5cZ3BOw1JiTaYl"
    },
    {
      step: "STEP 03",
      title: "Moisturize",
      desc: "Lock in active ingredients and provide hydration.",
      ingredient: "Hyaluronic Acid",
      suitability: 95,
      icon: "spa",
      imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuDofVJdrE_gdZBVj0xPQKJp8qy_3Vtvb6BiuYvGGyn7V7U5LMRRB67IeC9bd2EA7C-VZVF6mGS-5efYWqYGJICNta2wiExQJzEFe_1w2uNVZIAbAYofyg1vDmcuXzrPD312lmtRfvC3hyuhUmYO7PddJlJuCPhkC06BGJeWgpy4U2IW5PtruFoqUgtuuBTgrOwtRU_7MpaNUq85ICN0snQFzqDzikYwnMaCLlOckQQftnwn_ZL5RmKmcAPmLPH7gt3_gZGcAhODkUXD"
    },
    {
      step: "STEP 04",
      title: "Protect",
      desc: "Crucial UV protection to prevent premature aging.",
      ingredient: "SPF 50+ Broad Spectrum",
      suitability: 100,
      icon: "wb_sunny",
      imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuDjqy33caU_iWvgkz-KICT4x1Mc0k3V6YrQHpiJ3nRT1AYKThlV5Z6awYNX5fcWJNLfP6cOTTyecOw7i48wrOAIbO1l-kghfhPbtu2C6lkJDQ8cgSvpC7r7hRmylDVBp7GkcaGpa7mfXXrS71e9v9V9iGZ_PFBv70EcUOgEPtnTHYPULfB2LMzTjvjYsOBJls1-lGA44bYjRgj9FO4-02pf5yEaUMxcBCg-ctSJ8FbbZfxCp0rNZp6__EENY5t7QU2cPqM8TXWrxLPI"
    }
  ],
  eveningRoutine: [
    {
      step: "STEP 01",
      title: "Double Cleanse",
      desc: "Oil cleanser followed by water-based cleanser to remove sunscreen & toxins.",
      ingredient: "Deep Pore Purification",
      suitability: 96,
      icon: "clean_hands",
      imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuDjyHJcV-twFeZtbqMVRqKO6ym2i36PG1T6yRV20xIQryFTjVkn8sVUi5Pn1xbq7q-bZF-ldMbMLgJshmWrUtALYXaL4ytniDigUXgS7pz1TQpRdzWD3Hw9NT9XcE7ylsH-J67jKJZfH1j7ZBPl2hS65E0ZxZk1dkSPK9WmuMStlAj7DrzLKe1QoHrPZXhYzGh7JxifCke91ocd37wKBHqXsA71MZw9txXoPJU01FYaBZhua8QeHrSZd5UWBFASqHCzhJSgxdZPkszj"
    },
    {
      step: "STEP 02",
      title: "Repair & Treat",
      desc: "Nighttime cell turnover and intensive hydration.",
      tags: ["Retinol (0.5%)", "Peptides"],
      suitability: 89,
      icon: "bedtime",
      imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuB7TB2jsgG2GfchTcz7tSLYr5JnxeCCSwLvGkEtHIP0IwgCoXjeRvUgWFebun7wPsiIiNYeXEs0u22St4vfeaCCeQn1-aH0GMvU1HNHdADRVu-cW5qenkpCvuhhoui9yXZ7dUqwkCPSKUzZ98EK9-Ik4fPQ0ZhkVp-swKdZkIkv6SzGDwB6dH6ILgu6lWfTrbjLaD7RkcIzxwrDpXSKNugBQ5CWMnREQSaN_HhZmmIwOBxpy05biJHXdkK9SnWjFX5cZ3BOw1JiTaYl"
    },
    {
      step: "STEP 03",
      title: "Seal",
      desc: "Heavy-duty ceramide cream to repair the skin barrier overnight.",
      ingredient: "Ceramides + Lipids",
      suitability: 97,
      icon: "night_shelter",
      imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuDofVJdrE_gdZBVj0xPQKJp8qy_3Vtvb6BiuYvGGyn7V7U5LMRRB67IeC9bd2EA7C-VZVF6mGS-5efYWqYGJICNta2wiExQJzEFe_1w2uNVZIAbAYofyg1vDmcuXzrPD312lmtRfvC3hyuhUmYO7PddJlJuCPhkC06BGJeWgpy4U2IW5PtruFoqUgtuuBTgrOwtRU_7MpaNUq85ICN0snQFzqDzikYwnMaCLlOckQQftnwn_ZL5RmKmcAPmLPH7gt3_gZGcAhODkUXD"
    },
    {
      step: "OPTIONAL",
      title: "Eye Recovery",
      desc: "Target dark circles and fine lines while you sleep.",
      ingredient: "Caffeine Infused",
      suitability: 91,
      icon: "eye_tracking",
      imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuDjqy33caU_iWvgkz-KICT4x1Mc0k3V6YrQHpiJ3nRT1AYKThlV5Z6awYNX5fcWJNLfP6cOTTyecOw7i48wrOAIbO1l-kghfhPbtu2C6lkJDQ8cgSvpC7r7hRmylDVBp7GkcaGpa7mfXXrS71e9v9V9iGZ_PFBv70EcUOgEPtnTHYPULfB2LMzTjvjYsOBJls1-lGA44bYjRgj9FO4-02pf5yEaUMxcBCg-ctSJ8FbbZfxCp0rNZp6__EENY5t7QU2cPqM8TXWrxLPI"
    }
  ],
  ingredientsToAvoid: [
    { name: "Salicylic Acid", reason: "Due to sensitivity" },
    { name: "Fragrance", reason: "Barrier optimization" }
  ],
  shopProducts: [
    {
      id: "prod-1",
      name: "Clarifying BHA Elixir",
      desc: "Specialized for hormonal acne and deep pore congestion. Neutralizes active inflammation while maintaining moisture barrier.",
      price: 42.00,
      matchScore: 98,
      keyIngredients: "2% Salicylic Acid, Green Tea, Zinc PCA",
      whyForYou: "Targeted for the persistent cystic bumps detected on your chin area.",
      imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuBqpQ4uhuDli9wOmlj4vYOmCRdeMDX6LRxIV_neBi_J-_u3VOmzVdS21ROTBAdW6BKvXAVr8GSCiLoALYULMikheF5gUh_jN_5425ZgiX-NxCwNHFR2Qz5yc54thV_HYn82LGRLPYDePvefGxCHRtu9kxTE9lH6cZPT8Nd7-G5XphfyoTGWnQoZS5hXlimVv1fiUPIcz9Buurl4LGpr08FGSqxw0OjmIONQ47tp2plMcaRFto_ypIpIIkHPNmW6tZkqDEVhqAZyPhmC",
      category: "Serum"
    },
    {
      id: "prod-2",
      name: "Soft Gel Cleanser",
      desc: "Non-stripping amino acid base. Perfectly purifies without tightness.",
      price: 28.00,
      matchScore: 89,
      keyIngredients: "Ceramides, Rice Water, Aloe",
      whyForYou: "Balances the high sebum detected without damaging your sensitive barrier.",
      imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuB-x2_jZLL79DAJA6iQAlRUJaCta6iqv9fLlEE8URWRY7IEr4A-VUbGpeyQ4OUBhTQCaVRfcSyQ1lpWuWOZB2Rkdg_X8KE-XnZY_2Bdr2wh-wY7tLNZNSYY0FPaSD3yaVVRDzTyL7KLHpsuTygB0jcwSWs3ejo8_RrRqz7FOcICb6AGkeyxWOifApQiA8PAXgG1YD9p6iaJu8gqDtIIxPnYlF2EPfNb4WW0e1sL2b4BKgqb8uZMexTVycAqcbvsQWuu-9TeFfk4GuvP",
      category: "Cleanser"
    },
    {
      id: "prod-3",
      name: "Barrier Repair Balm",
      desc: "Lightweight whipped texture. Imparts an airy, soothing sensation.",
      price: 36.00,
      matchScore: 82,
      keyIngredients: "Squalane, Niacinamide",
      whyForYou: "Calms the surface redness flagged in your T-zone analysis.",
      imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuBL7duXhSI6t7WMY9slfXfSCaGKy_uD9Kt0Y5ARGs9AqF9Et3gZSVRHEhsHtJaq9cMcjU6danglIdnZj-uXZsURccULzj05QKJcoVCp_PRYyMR2if0_vYdHcA8dNjRjiqkaR9fbNJE1WOPplw5eaRfwMD8ckSoBezwV2cYRIDHNPf3DGYytx-RATrD8ZSV_u8sqcgxe3CYLpXotWniz0IHvIsLz-9MbGW0zsleCOL-Pv8Lz0TXlwGrSJjgYkGEZQxbqHoQdO8A_90of",
      category: "Moisturizer"
    },
    {
      id: "prod-4",
      name: "Daily Shield SPF 50",
      desc: "Invisible finish, oil-free broad spectrum protection.",
      price: 24.00,
      matchScore: 91,
      keyIngredients: "Hyaluronic Acid, Vitamin E",
      whyForYou: "Prevents post-acne marks (PIH) from darkening due to UV exposure.",
      imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuB7cCMTon0rmxGbm521quvFNmWOHwxr6Wjq4idUhu0k80_5G2YCI9kFSqeoeuOOYzoBSNy9YZMG3lv-A_0TfWHJ-Q5MxIB4N9nztXWuewUmC-0oizgjRw_Tr6qEZ97sM2XtxBBnosXqXb05G9L9S7eBckDDPTcWkWxKR5wLpoLq2XJpHI3FwmZGiqmT8yzl1V0PHllM9R9Vb7RW6lR9sRutFsqIEQhs5fYy0iCQhRIewiIGy9LO87NZzV_j78mckjtTcjMuIzG2sePd",
      category: "Sunscreen"
    }
  ]
};

// Skincare Analysis API endpoint
app.post("/api/analyze-skin", async (req, res) => {
  const { imageBase64, skinIssuesType } = req.body;

  // Let's check if the client is available
  const ai = getGeminiClient();

  if (!ai || !imageBase64) {
    // If Gemini key is not configured or no image is passed, return sample data with custom variation if skinIssuesType is provided
    let customData = { ...sampleAnalysisData };
    if (skinIssuesType === "dry_sensitive") {
      customData.skinType = "Dry & Sensitive Skin";
      customData.skinTypeDesc = "Decreased natural lipid production with high vulnerability to trans-epidermal water loss.";
      customData.badges = ["Slightly Dehydrated", "Acidic pH"];
      customData.acneSeverity = "None";
      customData.acneSeverityLevel = 0;
      customData.acneSeverityDesc = "No active acne lesions or non-inflammatory congestion detected. General skin surface is clear.";
      customData.clarityScore = 95;
      customData.skinScore = 88;
      customData.primaryConcerns = [
        { title: "Dehydration Lines", desc: "Mild flaking and tight sensation in the forehead." },
        { title: "Redness / Flushing", desc: "Pronounced vascular response on cheek wings." }
      ];
      customData.ingredientsToAvoid = [
        { name: "Salicylic Acid", reason: "Excessive drying hazard" },
        { name: "Alcohol Denat.", reason: "Barrier degradation concern" }
      ];
    } else if (skinIssuesType === "active_acne") {
      customData.skinType = "Oily & Acne-Prone Skin";
      customData.skinTypeDesc = "Elevated sebum secretion rate with follicular hyperkeratosis and bacterial proliferation.";
      customData.badges = ["Highly Active Sebum", "Alkaline pH"];
      customData.acneSeverity = "Moderate";
      customData.acneSeverityLevel = 2;
      customData.acneSeverityDesc = "Multiple papules and closed comedones identified on chin, jawline, and nose.";
      customData.clarityScore = 74;
      customData.skinScore = 68;
      customData.primaryConcerns = [
        { title: "Active Comedones", desc: "Hormonally driven papules on jawline." },
        { title: "Excess Sebum", desc: "Overall shiny appearance and enlarged pores." }
      ];
      customData.ingredientsToAvoid = [
        { name: "Coconut Oil", reason: "Highly comedogenic risk" },
        { name: "Synthetic Fragrances", reason: "Inflammatory exacerbation trigger" }
      ];
    }
    return res.json({ success: true, isMock: true, data: customData });
  }

  try {
    // Call Gemini to perform structured skin analysis
    const prompt = `You are a clinical board-certified AI skincare dermatologist. Analyze this user face image and return a detailed, professional, medical-grade skin assessment in JSON format.
You must return a response that fits the following JSON schema strictly.

JSON Schema:
{
  "clarityScore": number (0-100),
  "skinScore": number (0-100),
  "skinType": string (e.g. "Combination Skin", "Oily & Acne-Prone Skin", "Dry & Sensitive Skin", etc.),
  "skinTypeDesc": string (professional scientific explanation of their skin type),
  "badges": array of strings (2 descriptors e.g. ["Hydrated", "pH Balanced", "Highly Active Sebum", "Sensitive Barrier"]),
  "acneSeverity": string ("None", "Mild", "Moderate", "Severe"),
  "acneSeverityLevel": number (0-4),
  "acneSeverityDesc": string (detailed visual dermatology scan of acne/comedone density),
  "primaryConcerns": [
    { "title": string, "desc": string },
    { "title": string, "desc": string }
  ],
  "hotspots": [
    { "id": "sebum", "title": string, "top": number (estimated face coordinate 10-90), "left": number (estimated face coordinate 10-90) },
    { "id": "inflammation", "title": string, "top": number, "left": number },
    { "id": "congestion", "title": string, "top": number, "left": number }
  ],
  "insights": [
    { "id": "sebum", "title": "Sebum Regulation", "desc": string, "suggestion": string, "icon": "biotech" },
    { "id": "barrier", "title": "Barrier Integrity", "desc": string, "suggestion": string, "icon": "shield_with_heart" },
    { "id": "cell", "title": "Cell Turnover", "desc": string, "suggestion": string, "icon": "opacity" }
  ],
  "morningRoutine": [
    { "step": "STEP 01", "title": "Cleanse", "desc": string, "ingredient": string, "suitability": number (80-100), "icon": "waves" },
    { "step": "STEP 02", "title": "Treat", "desc": string, "tags": array of strings (active ingredients recommended), "suitability": number },
    { "step": "STEP 03", "title": "Moisturize", "desc": string, "ingredient": string, "suitability": number },
    { "step": "STEP 04", "title": "Protect", "desc": string, "ingredient": string, "suitability": number }
  ],
  "eveningRoutine": [
    { "step": "STEP 01", "title": "Double Cleanse", "desc": string, "ingredient": string, "suitability": number },
    { "step": "STEP 02", "title": "Repair & Treat", "desc": string, "tags": array of strings (repair ingredients recommended), "suitability": number },
    { "step": "STEP 03", "title": "Seal", "desc": string, "ingredient": string, "suitability": number },
    { "step": "OPTIONAL", "title": "Eye Recovery", "desc": string, "ingredient": string, "suitability": number }
  ],
  "ingredientsToAvoid": [
    { "name": string, "reason": string },
    { "name": string, "reason": string }
  ],
  "shopProducts": [
    { "id": "prod-1", "name": "Clarifying BHA Elixir", "desc": string, "price": 42.00, "matchScore": number (80-100), "keyIngredients": string, "whyForYou": string, "category": "Serum" },
    { "id": "prod-2", "name": "Soft Gel Cleanser", "desc": string, "price": 28.00, "matchScore": number, "keyIngredients": string, "whyForYou": string, "category": "Cleanser" },
    { "id": "prod-3", "name": "Barrier Repair Balm", "desc": string, "price": 36.00, "matchScore": number, "keyIngredients": string, "whyForYou": string, "category": "Moisturizer" },
    { "id": "prod-4", "name": "Daily Shield SPF 50", "desc": string, "price": 24.00, "matchScore": number, "keyIngredients": string, "whyForYou": string, "category": "Sunscreen" }
  ]
}

Only return clean, valid JSON matching this schema. Avoid any extra wrapper text, markdown, or comments outside the JSON structure. Use your specialized vision capabilities to inspect the facial structure, redness, pores, and sheen of the provided image to give personalized, realistic feedback.`;

    const base64Data = imageBase64.replace(/^data:image\/\w+;base64,/, "");

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [
        {
          inlineData: {
            mimeType: "image/jpeg",
            data: base64Data
          }
        },
        prompt
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            clarityScore: { type: Type.INTEGER },
            skinScore: { type: Type.INTEGER },
            skinType: { type: Type.STRING },
            skinTypeDesc: { type: Type.STRING },
            badges: { type: Type.ARRAY, items: { type: Type.STRING } },
            acneSeverity: { type: Type.STRING },
            acneSeverityLevel: { type: Type.INTEGER },
            acneSeverityDesc: { type: Type.STRING },
            primaryConcerns: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  desc: { type: Type.STRING }
                },
                required: ["title", "desc"]
              }
            },
            hotspots: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  title: { type: Type.STRING },
                  top: { type: Type.INTEGER },
                  left: { type: Type.INTEGER }
                },
                required: ["id", "title", "top", "left"]
              }
            },
            insights: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  title: { type: Type.STRING },
                  desc: { type: Type.STRING },
                  suggestion: { type: Type.STRING },
                  icon: { type: Type.STRING }
                },
                required: ["id", "title", "desc", "suggestion", "icon"]
              }
            },
            morningRoutine: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  step: { type: Type.STRING },
                  title: { type: Type.STRING },
                  desc: { type: Type.STRING },
                  ingredient: { type: Type.STRING },
                  tags: { type: Type.ARRAY, items: { type: Type.STRING } },
                  suitability: { type: Type.INTEGER },
                  icon: { type: Type.STRING }
                },
                required: ["step", "title", "desc", "suitability"]
              }
            },
            eveningRoutine: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  step: { type: Type.STRING },
                  title: { type: Type.STRING },
                  desc: { type: Type.STRING },
                  ingredient: { type: Type.STRING },
                  tags: { type: Type.ARRAY, items: { type: Type.STRING } },
                  suitability: { type: Type.INTEGER },
                  icon: { type: Type.STRING }
                },
                required: ["step", "title", "desc", "suitability"]
              }
            },
            ingredientsToAvoid: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  reason: { type: Type.STRING }
                },
                required: ["name", "reason"]
              }
            },
            shopProducts: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  name: { type: Type.STRING },
                  desc: { type: Type.STRING },
                  price: { type: Type.NUMBER },
                  matchScore: { type: Type.INTEGER },
                  keyIngredients: { type: Type.STRING },
                  whyForYou: { type: Type.STRING },
                  category: { type: Type.STRING }
                },
                required: ["id", "name", "desc", "price", "matchScore", "keyIngredients", "whyForYou", "category"]
              }
            }
          },
          required: [
            "clarityScore", "skinScore", "skinType", "skinTypeDesc", "badges",
            "acneSeverity", "acneSeverityLevel", "acneSeverityDesc", "primaryConcerns",
            "hotspots", "insights", "morningRoutine", "eveningRoutine", "ingredientsToAvoid",
            "shopProducts"
          ]
        }
      }
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("Empty response from Gemini API");
    }

    const parsedData = JSON.parse(resultText);

    // Merge in corresponding product and routine image URLs from sample data so they display high-quality clinical product shots
    const enrichedMorning = parsedData.morningRoutine.map((item: any, idx: number) => ({
      ...item,
      icon: item.icon || sampleAnalysisData.morningRoutine[idx]?.icon || "waves",
      imageUrl: sampleAnalysisData.morningRoutine[idx]?.imageUrl || sampleAnalysisData.morningRoutine[2].imageUrl
    }));

    const enrichedEvening = parsedData.eveningRoutine.map((item: any, idx: number) => ({
      ...item,
      icon: item.icon || sampleAnalysisData.eveningRoutine[idx]?.icon || "bedtime",
      imageUrl: sampleAnalysisData.eveningRoutine[idx]?.imageUrl || sampleAnalysisData.eveningRoutine[2].imageUrl
    }));

    const enrichedProducts = parsedData.shopProducts.map((item: any, idx: number) => ({
      ...item,
      imageUrl: sampleAnalysisData.shopProducts[idx]?.imageUrl || sampleAnalysisData.shopProducts[0].imageUrl
    }));

    const enrichedData = {
      ...parsedData,
      morningRoutine: enrichedMorning,
      eveningRoutine: enrichedEvening,
      shopProducts: enrichedProducts,
      hotspots: parsedData.hotspots.map((item: any) => ({
        ...item,
        color: item.id === "sebum" ? "primary" : item.id === "inflammation" ? "secondary" : "error"
      }))
    };

    return res.json({ success: true, isMock: false, data: enrichedData });

  } catch (error: any) {
    console.error("Gemini analysis error:", error);
    // Graceful fallback if Gemini errors
    return res.json({
      success: true,
      isMock: true,
      error: error.message,
      data: sampleAnalysisData
    });
  }
});

// Serve static assets and Vite middleware
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`GLOW_LAB server running on http://localhost:${PORT}`);
  });
}

startServer();
