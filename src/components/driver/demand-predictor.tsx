'use client';

import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Loader2, Wand2, MapPin, Clock, Calendar } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { predictDemand, PredictDemandOutput } from '@/ai/flows/predict-demand';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

const formSchema = z.object({
  currentLocation: z.string().min(1, 'Current location is required.'),
  timeOfDay: z.string().min(1, 'Time of day is required.'),
  dayOfWeek: z.string().min(1, 'Day of the week is required.'),
});

const timesOfDay = ['Morning', 'Afternoon', 'Evening', 'Night'];
const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export function DemandPredictor() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PredictDemandOutput | null>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      currentLocation: 'Midtown, Manhattan',
      timeOfDay: 'Evening',
      dayOfWeek: 'Friday',
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const output = await predictDemand(values);
      setResult(output);
    } catch (e) {
      setError('Failed to predict demand. Please try again.');
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle className="font-headline text-2xl">Demand Predictor</CardTitle>
          <CardDescription>Find where the demand is highest right now.</CardDescription>
        </CardHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="currentLocation"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-2"><MapPin className="text-muted-foreground" /> Current Location</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Downtown Brooklyn" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="timeOfDay"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-2"><Clock className="text-muted-foreground" /> Time of Day</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger><SelectValue placeholder="Select time..." /></SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {timesOfDay.map(time => <SelectItem key={time} value={time}>{time}</SelectItem>)}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="dayOfWeek"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-2"><Calendar className="text-muted-foreground" /> Day of Week</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger><SelectValue placeholder="Select day..." /></SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {daysOfWeek.map(day => <SelectItem key={day} value={day}>{day}</SelectItem>)}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
            <CardFooter>
              <Button type="submit" disabled={loading} className="w-full">
                {loading ? <Loader2 className="animate-spin" /> : 'Predict Demand'}
                {!loading && <Wand2 />}
              </Button>
            </CardFooter>
          </form>
        </Form>
      </Card>
      
      <Card className="flex flex-col">
        <CardHeader>
          <CardTitle className="font-headline">Prediction Results</CardTitle>
          <CardDescription>Hotspots will be shown here.</CardDescription>
        </CardHeader>
        <CardContent className="flex-grow flex items-center justify-center">
        {loading && <Loader2 className="h-8 w-8 animate-spin text-primary" />}
        {error && (
            <Alert variant="destructive">
                <AlertTitle>Error</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
            </Alert>
        )}
        {result && (
            <div className="w-full space-y-4">
                <h3 className="text-lg font-semibold">High-Demand Areas:</h3>
                <div className="flex flex-wrap gap-2">
                    {result.highDemandAreas.map((area, i) => (
                        <div key={i} className="bg-accent/20 text-accent-foreground border border-accent rounded-full px-3 py-1 text-sm font-medium">
                            {area}
                        </div>
                    ))}
                </div>
                <Alert className="mt-4 border-primary/50">
                    <Wand2 className="h-4 w-4" />
                    <AlertTitle className="text-primary">AI Reasoning</AlertTitle>
                    <AlertDescription>{result.reasoning}</AlertDescription>
                </Alert>
            </div>
        )}
        {!loading && !error && !result && (
            <div className="text-center text-muted-foreground">
                <p>Submit the form to see demand predictions.</p>
            </div>
        )}
        </CardContent>
      </Card>
    </div>
  );
}
