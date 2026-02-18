import { GoogleGenAI, Type } from "@google/genai";
import { UserProfile, FitnessPlan } from "../types";

export const generateFitnessPlan = async (profile: UserProfile): Promise<FitnessPlan> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key is missing. Please check your .env file.");
  }

  const ai = new GoogleGenAI({ apiKey });

  const prompt = `
    Generate a 7-day personalized workout and diet plan specifically for a student. 
    Profile:
    - Age: ${profile.age}
    - Gender: ${profile.gender}
    - Weight: ${profile.weight}kg, Height: ${profile.height}cm
    - Fitness Goal: ${profile.fitnessGoal}
    - Activity Level: ${profile.activityLevel}
    - Student Budget: ${profile.budgetLevel} (Prioritize cheap, high-nutrition staples like eggs, oats, beans, local produce)
    - Dietary Preference: ${profile.dietaryPreference}
    - Cultural Context/Cuisine: ${profile.culturalBackground}
    - Available Equipment: ${profile.equipmentAvailable.join(', ')}
    - Health/Medical Notes: ${profile.medicalConditions || 'None'}

    Strict Requirements:
    1. Practicality: Meals must be quick for students (under 20 mins) and use minimal equipment.
    2. Budget: Ensure recipes are realistic for the selected budget level.
    3. Form Check: Provide a YouTube form search URL for every exercise (e.g., https://www.youtube.com/results?search_query=how+to+do+plank+form).
    4. Completeness: Return EXACTLY 7 days of daily workout and meal plans.
    5. Cultural Sensitivity: Respect the cultural background for meal suggestions.
  `;

  const mealSchema = {
    type: Type.OBJECT,
    required: ["name", "description", "ingredients", "calories", "protein", "estCost"],
    properties: {
      name: { type: Type.STRING, description: "Name of the meal" },
      description: { type: Type.STRING, description: "Brief description of why this is good for the user's goal" },
      ingredients: { type: Type.ARRAY, items: { type: Type.STRING }, description: "List of ingredients" },
      calories: { type: Type.NUMBER, description: "Approximate calorie count" },
      protein: { type: Type.STRING, description: "Approximate protein content (e.g. '25g')" },
      estCost: { type: Type.STRING, description: "Estimated cost in USD or local context" }
    }
  };

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: prompt,
      config: {
        temperature: 0.7,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["workoutPlan", "dietPlan", "generalAdvice", "budgetTips"],
          properties: {
            workoutPlan: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                required: ["day", "focus", "exercises"],
                properties: {
                  day: { type: Type.STRING },
                  focus: { type: Type.STRING, description: "The theme of the day (e.g., Upper Body Burn, Recovery Flow)" },
                  exercises: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      required: ["name", "sets", "reps", "rest", "notes", "videoUrl"],
                      properties: {
                        name: { type: Type.STRING },
                        sets: { type: Type.NUMBER },
                        reps: { type: Type.STRING },
                        rest: { type: Type.STRING },
                        notes: { type: Type.STRING },
                        videoUrl: { type: Type.STRING }
                      }
                    }
                  }
                }
              }
            },
            dietPlan: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                required: ["day", "meals"],
                properties: {
                  day: { type: Type.STRING },
                  meals: {
                    type: Type.OBJECT,
                    required: ["breakfast", "lunch", "dinner", "snacks"],
                    properties: {
                      breakfast: mealSchema,
                      lunch: mealSchema,
                      dinner: mealSchema,
                      snacks: mealSchema
                    }
                  }
                }
              }
            },
            generalAdvice: { type: Type.STRING, description: "Overall mindset and fitness advice" },
            budgetTips: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "3-5 tips for staying healthy on a student budget"
            }
          }
        }
      }
    });

    if (!response.text) {
      throw new Error("The AI returned an empty response. This might be due to safety filters.");
    }

    return JSON.parse(response.text);
  } catch (error: any) {
    console.error("Gemini API Error Detail:", error);
    if (error.message?.includes("API_KEY_INVALID") || error.message?.includes("API key not found")) {
      throw new Error("Invalid API Key. Please verify your Gemini API key in the .env file.");
    }
    throw new Error(error.message || "Failed to generate your personalized plan.");
  }
};