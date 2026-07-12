import { GoogleGenAI, Type } from '@google/genai';
import { Itinerary, BudgetBreakdown } from '../src/types';

// Lazy initialize the Gemini client to avoid crashes if the key is missing on start
let aiClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY environment variable is required to generate travel plans.');
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

interface TravelPlanInput {
  destination: string;
  country: string;
  startDate: string;
  endDate: string;
  budgetLimit: number;
  currency: string;
  days: number;
  travelers: number;
  travelStyle: string; // Luxury, Budget, Adventure, Family, Romantic, Backpacking, Business
  interests: string[]; // Nature, Nightlife, Shopping, History, Culture, Adventure, Food
  transportation: string;
  hotelType: string;
  notes: string;
}

export async function generateTravelPlan(input: TravelPlanInput): Promise<{ itinerary: Itinerary; budgetBreakdown: BudgetBreakdown }> {
  const ai = getAiClient();

  const prompt = `
Generate a highly detailed, professional, and personalized travel itinerary for a trip to ${input.destination}, ${input.country}.
Here are the trip details:
- Dates: ${input.startDate} to ${input.endDate} (${input.days} Days)
- Number of Travelers: ${input.travelers}
- Budget Limit: ${input.budgetLimit} ${input.currency}
- Travel Style: ${input.travelStyle}
- Interests: ${input.interests.join(', ')}
- Transportation Preference: ${input.transportation}
- Preferred Hotel Type: ${input.hotelType}
- Additional Notes & Requests: ${input.notes || 'None'}

You must return a valid, parsable JSON object strictly containing two top-level keys: "itinerary" and "budgetBreakdown". Do not wrap the JSON in markdown blocks like \`\`\`json. Return ONLY the raw JSON string.

The JSON structure MUST follow this exact format:
{
  "itinerary": {
    "summary": "A captivating, high-level travel summary based on user style and notes.",
    "bestTimeToVisit": "Best month/season to visit this destination.",
    "travelTips": ["A list of 3-4 professional travel tips (public transport, etiquette, etc.)"],
    "safetyTips": ["2-3 specific safety and health recommendations for this location."],
    "packingSuggestions": ["A list of 4-5 key items to pack based on travel style and destination."],
    "emergencyNumbers": {
      "police": "local emergency police contact",
      "medical": "local emergency ambulance contact",
      "embassy": "contact info for foreign travelers"
    },
    "days": [
      {
        "dayNumber": 1,
        "theme": "Theme of Day 1 (e.g., 'Historical Treasures & Night Markets')",
        "activities": {
          "breakfast": {
            "title": "A specific local breakfast cafe/spot name",
            "description": "Engaging description of what to eat and the vibe.",
            "cost": 15,
            "location": "Detailed address or landmark location",
            "time": "08:30 AM"
          },
          "morning": {
            "title": "A prominent morning activity or place",
            "description": "Detailed description of the experience.",
            "cost": 30,
            "location": "Detailed location address",
            "time": "10:00 AM"
          },
          "lunch": {
            "title": "A high-rated lunch restaurant",
            "description": "Delicious local cuisine choices recommended for lunch.",
            "cost": 20,
            "location": "Address",
            "time": "12:30 PM"
          },
          "afternoon": {
            "title": "Afternoon exploration or museum visit",
            "description": "Engaging detail on the sight.",
            "cost": 25,
            "location": "Address",
            "time": "03:00 PM"
          },
          "evening": {
            "title": "Evening highlight (sunset spot, cruise, views)",
            "description": "Detailed sight details.",
            "cost": 15,
            "location": "Address",
            "time": "06:30 PM"
          },
          "dinner": {
            "title": "Outstanding traditional dinner spot",
            "description": "Exquisite culinary recommendations matching interests.",
            "cost": 40,
            "location": "Address",
            "time": "08:00 PM"
          }
        },
        "hotelRecommendation": {
          "name": "An excellent hotel match (Luxury, boutique, or hostel matching style)",
          "rating": 4.7,
          "pricePerNight": 120,
          "amenities": ["Wi-Fi", "AC", "Breakfast", "Pool", "Central Location"],
          "location": "Hotel street address",
          "description": "Why this hotel is recommended for their travel style.",
          "bookingUrl": "https://www.booking.com/"
        },
        "estimatedCost": 255
      }
    ]
  },
  "budgetBreakdown": {
    "accommodation": 480,
    "food": 360,
    "transportation": 150,
    "activities": 220,
    "shopping": 100,
    "miscellaneous": 90,
    "total": 1400
  }
}

Important Rules:
1. Generate exactly ${input.days} day items inside "itinerary.days".
2. Respect the budget limit (${input.budgetLimit} ${input.currency}). Ensure the "budgetBreakdown.total" matches the sum of its items and is reasonably close to or below the budget limit, adjusted for the number of days and travelers.
3. Hotel and activity names MUST be real, famous places in ${input.destination}.
4. Provide realistic costs in ${input.currency}.
`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        temperature: 0.7,
        systemInstruction: 'You are an elite, Michelin-guide style AI travel planner. Your travel guides are detailed, accurate, beautifully described, and filled with insider gems, secret local spots, cultural notes, and authentic dining places.'
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error('Gemini model returned empty response.');
    }

    const data = JSON.parse(text.trim());
    if (!data.itinerary || !data.budgetBreakdown) {
      throw new Error('Invalid JSON structure generated by AI.');
    }

    return data;
  } catch (error) {
    console.error('Error generating AI travel plan:', error);
    throw error;
  }
}

export async function chatTravelAssistant(
  history: { role: 'user' | 'model'; parts: { text: string }[] }[],
  message: string
): Promise<string> {
  const ai = getAiClient();

  const chat = ai.chats.create({
    model: 'gemini-3.5-flash',
    config: {
      systemInstruction: `You are the ultimate digital travel concierge for "Plan Trip", an elite, personalized travel planning application.
      Be friendly, highly informative, concise, and professional. Avoid sales pitch talk, long intros, or excessive formatting.
      Help users with:
      1. Recommendation for packing, weather, visa, flight tips, safety, and local culture.
      2. Suggestions for hidden local cafes, culinary delights, and tourist spots.
      3. Answers about budgeting, travel styles, and specific itinerary adjustments.
      Keep answers under 3-4 direct, engaging bullet points or 1-2 paragraphs.`
    },
    history: history as any
  });

  const response = await chat.sendMessage({ message });
  return response.text || 'I am sorry, I could not generate a response. Please try again.';
}
