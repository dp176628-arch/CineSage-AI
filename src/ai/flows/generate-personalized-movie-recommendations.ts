// Client-side movie recommendations calling Gemini API directly to support static export and Spark plan deployment.

export async function generatePersonalizedMovieRecommendations(input: any) {
  const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY || "";
  
  if (!apiKey) {
    console.error("Missing NEXT_PUBLIC_GEMINI_API_KEY environment variable.");
    throw new Error("Gemini API Key is not configured. Please configure NEXT_PUBLIC_GEMINI_API_KEY.");
  }

  const prompt = `You are an expert movie recommender. Based on the user's preferences, generate a list of personalized movie recommendations. Provide exactly ${input.numRecommendations || 6} recommendations.
  Genres: ${input.genres.join(', ')}
  Moods: ${input.moods.join(', ')}
  Keywords: ${input.keywords?.join(', ')}`;

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: prompt,
              },
            ],
          },
        ],
        generationConfig: {
          responseMimeType: "application/json",
          responseSchema: {
            type: "OBJECT",
            properties: {
              recommendations: {
                type: "ARRAY",
                items: {
                  type: "OBJECT",
                  properties: {
                    title: { type: "STRING" },
                    releaseYear: { type: "INTEGER" },
                    posterThumbnailUrl: { type: "STRING" },
                    synopsis: { type: "STRING" },
                    cast: {
                      type: "ARRAY",
                      items: { type: "STRING" },
                    },
                    director: { type: "STRING" },
                    trailerLink: { type: "STRING" },
                  },
                  required: [
                    "title",
                    "releaseYear",
                    "posterThumbnailUrl",
                    "synopsis",
                    "cast",
                    "director",
                    "trailerLink",
                  ],
                },
              },
            },
            required: ["recommendations"],
          },
        },
      }),
    }
  );

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Gemini API request failed: ${response.statusText}. Details: ${errorText}`);
  }

  const data = await response.json();
  const textContent = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!textContent) {
    throw new Error("Invalid response format from Gemini API");
  }

  return JSON.parse(textContent);
}