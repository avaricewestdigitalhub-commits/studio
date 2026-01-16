'use server';
/**
 * @fileOverview Calculates a dynamic fare and optimized route for a ride request.
 *
 * - calculateRideDetails - A function that provides dynamic pricing and route optimization.
 * - CalculateRideDetailsInput - The input type for the calculateRideDetails function.
 * - CalculateRideDetailsOutput - The return type for the calculateRideDetails function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

export const CalculateRideDetailsInputSchema = z.object({
  pickup: z.string().describe('The pickup location of the ride.'),
  destination: z.string().describe('The destination of the ride.'),
  timeOfDay: z.string().describe('The current time of day (e.g., Morning, Afternoon, Evening).'),
  dayOfWeek: z.string().describe('The current day of the week (e.g., Monday, Friday).'),
});
export type CalculateRideDetailsInput = z.infer<typeof CalculateRideDetailsInputSchema>;

export const CalculateRideDetailsOutputSchema = z.object({
    fare: z.number().describe('The dynamically calculated fare for the ride in USD. This should be a single numerical value.'),
    distance: z.string().describe('The estimated distance of the ride (e.g., "10.5 miles").'),
    duration: z.string().describe('The estimated duration of the ride (e.g., "25 minutes").'),
    routeSuggestion: z.string().describe('A text description of the suggested optimized route.'),
    reasoning: z
        .string()
        .describe('The reasoning behind the dynamic fare calculation, mentioning factors like demand, time, and distance.'),
});
export type CalculateRideDetailsOutput = z.infer<typeof CalculateRideDetailsOutputSchema>;


export async function calculateRideDetails(
  input: CalculateRideDetailsInput
): Promise<CalculateRideDetailsOutput> {
  return calculateRideDetailsFlow(input);
}

const calculateRideDetailsPrompt = ai.definePrompt({
  name: 'calculateRideDetailsPrompt',
  input: {schema: CalculateRideDetailsInputSchema},
  output: {schema: CalculateRideDetailsOutputSchema},
  prompt: `You are an intelligent system for a rideshare app that calculates dynamic fares and optimizes routes. Your task is to provide a detailed ride calculation based on the user's request.

Ride Request:
- Pickup: {{{pickup}}}
- Destination: {{{destination}}}
- Time: {{{timeOfDay}}} on {{{dayOfWeek}}}

Instructions:
1.  **Estimate Distance and Duration:** Based on the pickup and destination, estimate the travel distance and duration.
2.  **Calculate Dynamic Fare:** Calculate a fair price in USD. Start with a base fare and apply a multiplier based on the time of day and day of the week. For example, fares should be higher during peak hours (Afternoon, Evening on a Friday) and lower during off-peak hours (Morning on a Monday). The final fare should be a single number.
3.  **Provide Route Suggestion:** Give a simple, text-based description of the most efficient route.
4.  **Explain Your Reasoning:** Briefly explain how you arrived at the fare, mentioning the key factors you considered (e.g., "Fare is adjusted for peak hour traffic.").`,
});

const calculateRideDetailsFlow = ai.defineFlow(
  {
    name: 'calculateRideDetailsFlow',
    inputSchema: CalculateRideDetailsInputSchema,
    outputSchema: CalculateRideDetailsOutputSchema,
  },
  async input => {
    const {output} = await calculateRideDetailsPrompt(input);
    return output!;
  }
);
