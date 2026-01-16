'use server';
/**
 * @fileOverview Finds the best ride for a driver from a list of available rides.
 *
 * - findBestRide - A function that suggests the best ride for a driver.
 * - FindBestRideInput - The input type for the findBestRide function.
 * - FindBestRideOutput - The return type for the findBestRide function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const RideSchema = z.object({
    id: z.string(),
    riderId: z.string(),
    pickupLocation: z.string(),
    dropoffLocation: z.string(),
    requestTime: z.string(),
    status: z.enum(['requested', 'accepted', 'in progress', 'completed', 'cancelled']),
    fare: z.number(),
    driverId: z.string().optional(),
    vehicleId: z.string().optional(),
    payoutStatus: z.enum(['pending', 'completed']).optional(),
});


const FindBestRideInputSchema = z.object({
  driverLocation: z.string().describe("The driver's current location."),
  availableRides: z.array(RideSchema).describe('A list of available ride objects.'),
});
export type FindBestRideInput = z.infer<typeof FindBestRideInputSchema>;

const FindBestRideOutputSchema = z.object({
  bestRide: RideSchema.optional().describe('The single best ride object for the driver.'),
  reasoning: z
    .string()
    .describe('The reasoning behind why this ride was chosen as the best option.'),
});
export type FindBestRideOutput = z.infer<typeof FindBestRideOutputSchema>;

export async function findBestRide(input: FindBestRideInput): Promise<FindBestRideOutput> {
  return findBestRideFlow(input);
}

const findBestRidePrompt = ai.definePrompt({
  name: 'findBestRidePrompt',
  input: {schema: FindBestRideInputSchema},
  output: {schema: FindBestRideOutputSchema},
  prompt: `You are an intelligent ride dispatch system. Your task is to find the most suitable ride for a driver from a list of available requests.

Consider the driver's current location and the pickup location of each ride to determine the best match. The best match is usually the one with the shortest travel time for the driver to the pickup point.

Driver's Current Location: {{{driverLocation}}}

Available Rides:
{{#each availableRides}}
- Ride ID: {{id}}, Pickup: {{pickupLocation}}, Destination: {{dropoffLocation}}, Fare: {{fare}}
{{/each}}

Analyze the locations and select the single best ride for the driver. If no rides are a good match (e.g., all are too far away), you can choose not to return a ride.
Provide a brief reasoning for your choice.`,
});

const findBestRideFlow = ai.defineFlow(
  {
    name: 'findBestRideFlow',
    inputSchema: FindBestRideInputSchema,
    outputSchema: FindBestRideOutputSchema,
  },
  async input => {
    if (input.availableRides.length === 0) {
      return {
        bestRide: undefined,
        reasoning: "No rides are currently available."
      };
    }
    if (input.availableRides.length === 1) {
       return {
        bestRide: input.availableRides[0],
        reasoning: "This is the only available ride."
      };
    }
    const {output} = await findBestRidePrompt(input);
    return output!;
  }
);
