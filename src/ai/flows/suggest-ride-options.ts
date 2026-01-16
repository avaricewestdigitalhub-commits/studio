'use server';

/**
 * @fileOverview A flow that suggests ride options based on destination and demand.
 *
 * - suggestRideOptions - A function that suggests ride options.
 * - SuggestRideOptionsInput - The input type for the suggestRideOptions function.
 * - SuggestRideOptionsOutput - The return type for the suggestRideOptions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestRideOptionsInputSchema = z.object({
  pickup: z.string().describe('The pickup location of the ride.'),
  destination: z.string().describe('The destination of the ride.'),
  currentDemand: z.string().describe('The current demand for rides.'),
});

export type SuggestRideOptionsInput = z.infer<typeof SuggestRideOptionsInputSchema>;

const SuggestRideOptionsOutputSchema = z.object({
  rideOptions: z
    .array(z.string())
    .describe('An array of suggested ride options (e.g., shared, express).'),
  reasoning: z.string().describe('The reasoning behind the suggested ride options.'),
});

export type SuggestRideOptionsOutput = z.infer<typeof SuggestRideOptionsOutputSchema>;

export async function suggestRideOptions(
  input: SuggestRideOptionsInput
): Promise<SuggestRideOptionsOutput> {
  return suggestRideOptionsFlow(input);
}

const suggestRideOptionsPrompt = ai.definePrompt({
  name: 'suggestRideOptionsPrompt',
  input: {schema: SuggestRideOptionsInputSchema},
  output: {schema: SuggestRideOptionsOutputSchema},
  prompt: `You are a ride-sharing expert. Given the rider's pickup location, destination, and the current demand, suggest the best ride options.

Pickup: {{{pickup}}}
Destination: {{{destination}}}
Current Demand: {{{currentDemand}}}

Consider factors like cost, speed, and convenience when suggesting ride options.

Output an array of suggested ride options and the reasoning behind your suggestions.`,
});

const suggestRideOptionsFlow = ai.defineFlow(
  {
    name: 'suggestRideOptionsFlow',
    inputSchema: SuggestRideOptionsInputSchema,
    outputSchema: SuggestRideOptionsOutputSchema,
  },
  async input => {
    const {output} = await suggestRideOptionsPrompt(input);
    return output!;
  }
);
