'use server';
import { config } from 'dotenv';
config();
import { enableFirebaseTelemetry } from '@genkit-ai/firebase';

import '@/ai/flows/predict-demand.ts';
import '@/ai/flows/find-best-ride.ts';
import '@/ai/flows/calculate-ride-details.ts';

enableFirebaseTelemetry();
