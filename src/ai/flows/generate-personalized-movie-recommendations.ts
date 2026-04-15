'use server';
/**
 * @fileOverview A Genkit flow for generating personalized movie recommendations.
 *
 * - generatePersonalizedMovieRecommendations - A function that generates movie recommendations based on user preferences.
 * - GeneratePersonalizedMovieRecommendationsInput - The input type for the generatePersonalizedMovieRecommendations function.
 * - GeneratePersonalizedMovieRecommendationsOutput - The return type for the generatePersonalizedMovieRecommendations function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GeneratePersonalizedMovieRecommendationsInputSchema = z.object({
  genres: z.array(z.string()).describe('A list of preferred movie genres (e.g., "Action", "Comedy", "Sci-Fi").'),
  moods: z.array(z.string()).describe('A list of desired moods or feelings for the movie (e.g., "Exciting", "Thought-provoking", "Relaxing").'),
  keywords: z.array(z.string()).describe('A list of specific keywords or themes related to the movie (e.g., "space opera", "time travel", "heist").'),
  numRecommendations: z.number().int().min(1).max(10).optional().default(5).describe('The desired number of movie recommendations.'),
});
export type GeneratePersonalizedMovieRecommendationsInput = z.infer<typeof GeneratePersonalizedMovieRecommendationsInputSchema>;

const MovieRecommendationSchema = z.object({
  title: z.string().describe('The title of the recommended movie.'),
  releaseYear: z.number().int().min(1900).max(2100).describe('The release year of the movie.'),
  posterThumbnailUrl: z.string().url().describe('A placeholder URL for the movie poster thumbnail. Example: "https://example.com/movie-poster.jpg"'),
  synopsis: z.string().describe('A brief summary or plot synopsis of the movie.'),
  cast: z.array(z.string()).describe('A list of main actors in the movie.'),
  director: z.string().describe('The director of the movie.'),
  trailerLink: z.string().url().describe('A placeholder URL for the movie trailer. Example: "https://youtube.com/watch?v=trailer_id"'),
});

const GeneratePersonalizedMovieRecommendationsOutputSchema = z.object({
  recommendations: z.array(MovieRecommendationSchema).describe('A list of personalized movie recommendations.'),
});
export type GeneratePersonalizedMovieRecommendationsOutput = z.infer<typeof GeneratePersonalizedMovieRecommendationsOutputSchema>;

export async function generatePersonalizedMovieRecommendations(
  input: GeneratePersonalizedMovieRecommendationsInput
): Promise<GeneratePersonalizedMovieRecommendationsOutput> {
  return generatePersonalizedMovieRecommendationsFlow(input);
}

const movieRecommendationPrompt = ai.definePrompt({
  name: 'movieRecommendationPrompt',
  input: {schema: GeneratePersonalizedMovieRecommendationsInputSchema},
  output: {schema: GeneratePersonalizedMovieRecommendationsOutputSchema},
  prompt: `You are an expert movie recommender. Based on the user's preferences, generate a list of personalized movie recommendations.

Provide exactly {{numRecommendations}} recommendations.
For each recommendation, include the title, release year, a placeholder URL for a poster thumbnail, a synopsis, the main cast, the director, and a placeholder URL for a trailer.
Ensure the placeholder URLs are valid URL strings, even if they point to example domains.

User Preferences:
{{#if genres}}
- Genres: {{#each genres}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}
{{/if}}
{{#if moods}}
- Moods: {{#each moods}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}
{{/if}}
{{#if keywords}}
- Keywords: {{#each keywords}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}
{{/if}}

Please format your response as a JSON object matching the following schema:
`,
});

const generatePersonalizedMovieRecommendationsFlow = ai.defineFlow(
  {
    name: 'generatePersonalizedMovieRecommendationsFlow',
    inputSchema: GeneratePersonalizedMovieRecommendationsInputSchema,
    outputSchema: GeneratePersonalizedMovieRecommendationsOutputSchema,
  },
  async input => {
    const {output} = await movieRecommendationPrompt(input);
    return output!;
  }
);
