'use server';

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GeneratePersonalizedMovieRecommendationsInputSchema = z.object({
  genres: z.array(z.string()),
  moods: z.array(z.string()),
  keywords: z.array(z.string()).optional(),
  numRecommendations: z.number().int().min(1).max(10).optional().default(6),
});

const MovieRecommendationSchema = z.object({
  title: z.string(),
  releaseYear: z.number(),
  posterThumbnailUrl: z.string(),
  synopsis: z.string(),
  cast: z.array(z.string()),
  director: z.string(),
  trailerLink: z.string(),
});

const GeneratePersonalizedMovieRecommendationsOutputSchema = z.object({
  recommendations: z.array(MovieRecommendationSchema),
});

export async function generatePersonalizedMovieRecommendations(input: any) {
  const {output} = await ai.generate({
    prompt: `You are an expert movie recommender. Based on the user's preferences, generate a list of personalized movie recommendations. Provide exactly ${input.numRecommendations} recommendations.
    Genres: ${input.genres.join(', ')}
    Moods: ${input.moods.join(', ')}
    Keywords: ${input.keywords?.join(', ')}`,
    output: { schema: GeneratePersonalizedMovieRecommendationsOutputSchema }
  });
  return output!;
}