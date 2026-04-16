import { Router, type IRouter } from "express";
import { openai } from "@workspace/integrations-openai-ai-server";
import {
  GetRecommendationBody,
  GetRecommendationResponse,
  GetWeatherQueryParams,
  GetWeatherResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/advisor/weather", async (req, res): Promise<void> => {
  const parsed = GetWeatherQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { lat, lon } = parsed.data;

  try {
    const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m&timezone=auto`;
    const weatherRes = await fetch(weatherUrl);
    const weatherData = (await weatherRes.json()) as {
      current: { temperature_2m: number; relative_humidity_2m: number };
      timezone: string;
    };

    const temperature = weatherData.current.temperature_2m;
    const humidity = weatherData.current.relative_humidity_2m;
    const timezone = weatherData.timezone ?? "";

    let locationName = timezone.replace("_", " ");
    let climateZone = "tropical";

    if (temperature > 30 && humidity < 50) {
      climateZone = "semi-arid";
    } else if (temperature > 25 && humidity >= 70) {
      climateZone = "tropical";
    } else if (temperature < 15) {
      climateZone = "temperate";
    } else {
      climateZone = "sub-tropical";
    }

    try {
      const geoUrl = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`;
      const geoRes = await fetch(geoUrl, {
        headers: { "User-Agent": "SmartFarmAdvisor/1.0" },
      });
      const geoData = (await geoRes.json()) as {
        address?: {
          village?: string;
          town?: string;
          city?: string;
          state?: string;
          country?: string;
        };
      };
      const addr = geoData.address;
      if (addr) {
        const parts = [
          addr.village ?? addr.town ?? addr.city,
          addr.state,
          addr.country,
        ].filter(Boolean);
        locationName = parts.join(", ");
      }
    } catch {
      req.log.warn("Failed to reverse geocode location");
    }

    const result = GetWeatherResponse.parse({
      temperature,
      humidity,
      locationName,
      climateZone,
    });
    res.json(result);
  } catch (err) {
    req.log.error({ err }, "Failed to fetch weather");
    res.status(500).json({ error: "Failed to fetch weather data" });
  }
});

router.post("/advisor/recommend", async (req, res): Promise<void> => {
  const parsed = GetRecommendationBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const {
    ph,
    nitrogen,
    phosphorus,
    potassium,
    moisture,
    latitude,
    longitude,
    locationName,
    temperature,
    humidity,
    season,
    waterAvailability,
    preferredCrop,
    language,
  } = parsed.data;

  const systemPrompt = `You are an agricultural expert trained on ICAR (Indian Council of Agricultural Research) guidelines and soil science.

Your task is to analyze soil data, environmental conditions, and user preferences to provide intelligent farming recommendations for Indian farmers.

RULES (STRICT AGRONOMY LOGIC):
- Follow ICAR-based recommendations
- If pH < 6 → suggest lime application in soil_correction
- If pH > 7.5 → suggest gypsum in soil_correction
- Low Nitrogen (< 200 kg/ha) → recommend Urea
- Low Phosphorus (< 20 kg/ha) → recommend DAP
- Low Potassium (< 100 kg/ha) → recommend MOP
- Consider season suitability, temperature compatibility, water availability, soil fertility, local climate
- Crop scores must be between 0-100
- Fertilizer dosage must be realistic (kg/acre or kg/hectare)
- Timing should include stages (basal, vegetative, flowering)
- Explanation must be simple, farmer-friendly, and practical
- Translate local_language explanation into ${language} (natural translation, not literal)
- Kharif season = June-September (monsoon crops: rice, maize, cotton, sorghum, groundnut)
- Rabi season = October-March (winter crops: wheat, mustard, gram, barley, lentils)
- Zaid season = March-June (summer crops: moong, watermelon, cucumber, bitter gourd)

Return ONLY valid JSON in this exact format:
{
  "location_details": {
    "detected_location": "string",
    "temperature": "string",
    "humidity": "string"
  },
  "crops": [
    {"name": "string", "score": number},
    {"name": "string", "score": number},
    {"name": "string", "score": number}
  ],
  "fertilizer": [
    {"name": "string", "dosage": "string", "timing": "string"}
  ],
  "soil_correction": ["string"],
  "explanation": {
    "english": "string",
    "local_language": "string"
  }
}`;

  const userPrompt = `Analyze this farm data and provide recommendations:

Soil Parameters:
- pH: ${ph}
- Nitrogen (N): ${nitrogen} kg/hectare
- Phosphorus (P): ${phosphorus} kg/hectare
- Potassium (K): ${potassium} kg/hectare
- Moisture: ${moisture}%

Location: ${locationName ?? (latitude && longitude ? `${latitude}, ${longitude}` : "Unknown")}
Temperature: ${temperature != null ? `${temperature}°C` : "Unknown"}
Humidity: ${humidity != null ? `${humidity}%` : "Unknown"}
Season: ${season}
Water availability: ${waterAvailability}
Preferred crop: ${preferredCrop ?? "None specified"}
User Language: ${language}

Provide exactly 3 crop recommendations with scores, realistic fertilizer recommendations with dosage and timing, soil corrections if needed, and a bilingual explanation.`;

  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-5.2",
      max_completion_tokens: 8192,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      response_format: { type: "json_object" },
    });

    const content = completion.choices[0]?.message?.content;
    if (!content) {
      res.status(500).json({ error: "No response from AI" });
      return;
    }

    let parsed_ai: unknown;
    try {
      parsed_ai = JSON.parse(content);
    } catch {
      req.log.error({ content }, "Failed to parse AI response as JSON");
      res.status(500).json({ error: "Invalid AI response format" });
      return;
    }

    const result = GetRecommendationResponse.safeParse(parsed_ai);
    if (!result.success) {
      req.log.error(
        { errors: result.error.message, content },
        "AI response failed schema validation",
      );
      res.status(500).json({ error: "AI response did not match expected format" });
      return;
    }

    res.json(result.data);
  } catch (err) {
    req.log.error({ err }, "Failed to get AI recommendation");
    res.status(500).json({ error: "Failed to generate recommendation" });
  }
});

export default router;
