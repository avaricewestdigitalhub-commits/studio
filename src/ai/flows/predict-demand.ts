'use server';
/**
 * @fileOverview Predicts areas of high demand for drivers.
 *
 * - predictDemand - A function that predicts areas of high demand.
 * - PredictDemandInput - The input type for the predictDemand function.
 * - PredictDemandOutput - The return type for the predictDemand function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PredictDemandInputSchema = z.object({
  currentLocation: z
    .string()
    .describe("The driver's current location as a string, e.g., 'latitude, longitude'."),
  timeOfDay: z
    .string()
    .describe('The current time of day, e.g., morning, afternoon, evening, night.'),
  dayOfWeek: z
    .string()
    .describe('The current day of the week, e.g., Monday, Tuesday, etc.'),
});
export type PredictDemandInput = z.infer<typeof PredictDemandInputSchema>;

const PredictDemandOutputSchema = z.object({
  highDemandAreas: z
    .array(z.string())
    .describe('An array of areas with predicted high demand.'),
  reasoning: z
    .string()
    .describe('The reasoning behind the demand prediction.'),
});
export type PredictDemandOutput = z.infer<typeof PredictDemandOutputSchema>;

export async function predictDemand(input: PredictDemandInput): Promise<PredictDemandOutput> {
  return predictDemandFlow(input);
}

const predictDemandPrompt = ai.definePrompt({
  name: 'predictDemandPrompt',
  input: {schema: PredictDemandInputSchema},
  output: {schema: PredictDemandOutputSchema},
  prompt: `You are a demand prediction expert for ride sharing applications.

Based on the driver's current location: {{{currentLocation}}}, the time of day: {{{timeOfDay}}}, and the day of the week: {{{dayOfWeek}}}, predict areas of high demand.

{{#if highDemandAreas}}
  Areas of high demand: {{{highDemandAreas}}}
{{/if}}

Explain your reasoning for the prediction.`,
});

const predictDemandFlow = ai.defineFlow(
  {
    name: 'predictDemandFlow',
    inputSchema: PredictDemandInputSchema,
    outputSchema: PredictDemandOutputSchema,
  },
  async input => {
    const {output} = await predictDemandPrompt(input);
    return output!;
  }
);
