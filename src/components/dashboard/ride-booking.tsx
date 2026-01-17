'use client';

import { useState, useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { MapPin, ArrowRight, Loader2, LocateFixed, DollarSign, Milestone, Clock, Route, Wand2 } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { calculateRideDetails, CalculateRideDetailsOutput } from '@/ai/flows/calculate-ride-details';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Separator } from '../ui/separator';
import { useUser, useFirestore, addDocumentNonBlocking } from '@/firebase';
import { collection } from 'firebase/firestore';
import { toast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const formSchema = z.object({
  pickup: z.string().min(1, 'Pickup location is required.'),
  destination: z.string().min(1, 'Destination is required.'),
});


function RideBookingSkeleton() {
    return (
        <Card className="w-full">
            <CardHeader>
                <CardTitle className="font-headline text-2xl">Where to?</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="space-y-2">
                    <Skeleton className="h-6 w-20" />
                    <Skeleton className="h-10 w-full" />
                </div>
                <div className="space-y-2">
                    <Skeleton className="h-6 w-24" />
                    <Skeleton className="h-10 w-full" />
                </div>
            </CardContent>
            <CardFooter className="flex-col items-stretch">
                <Skeleton className="h-10 w-full" />
            </CardFooter>
        </Card>
    );
}

export function RideBooking() {
  const [hasMounted, setHasMounted] = useState(false);
  useEffect(() => {
    setHasMounted(true);
  }, []);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<CalculateRideDetailsOutput | null>(null);
  const [isPaymentDialogOpen, setIsPaymentDialogOpen] = useState(false);
  const { user } = useUser();
  const firestore = useFirestore();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      pickup: '',
      destination: '',
    },
  });

  const handleUseLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          form.setValue('pickup', 'Current Location');
          toast({
            title: "Location Found",
            description: "Your current location has been set as the pickup point.",
          });
        },
        () => {
          toast({
            variant: "destructive",
            title: "Location Error",
            description: "Could not retrieve your location. Please enter it manually.",
          });
        }
      );
    } else {
      toast({
        variant: "destructive",
        title: "Unsupported",
        description: "Your browser does not support geolocation.",
      });
    }
  };

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const now = new Date();
      const timeOfDay = now.getHours() < 12 ? 'Morning' : now.getHours() < 18 ? 'Afternoon' : 'Evening';
      const dayOfWeek = now.toLocaleDateString('en-US', { weekday: 'long' });

      const output = await calculateRideDetails({
        pickup: values.pickup,
        destination: values.destination,
        timeOfDay: timeOfDay,
        dayOfWeek: dayOfWeek,
      });
      setResult(output);
    } catch (e) {
      setError('Failed to calculate ride details. Please try again.');
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  const handleBookRide = (fare: number) => {
    if (!user || !firestore) {
      toast({ variant: 'destructive', title: 'Please log in to book a ride.' });
      return;
    }

    const pickup = form.getValues('pickup');
    const destination = form.getValues('destination');

    const newRide = {
      riderId: user.uid,
      pickupLocation: pickup,
      dropoffLocation: destination,
      requestTime: new Date().toISOString(),
      status: 'requested' as const,
      fare: fare,
      driverId: '',
      vehicleId: '',
    };

    const ridesCollection = collection(firestore, 'rides');
    addDocumentNonBlocking(ridesCollection, newRide);

    toast({
      title: 'Ride Requested!',
      description: 'A driver will be with you shortly. You can see your ride in the "My Rides" page.',
    });
    setResult(null); // Clear results after booking
  };
  
  if (!hasMounted) {
    return <RideBookingSkeleton />;
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="font-headline text-2xl">Where to?</CardTitle>
      </CardHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <CardContent className="space-y-4">
            <FormField
              control={form.control}
              name="pickup"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center gap-2"><MapPin className="text-muted-foreground" /> Pickup</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Input placeholder="Enter pickup location" {...field} />
                      <Button 
                        type="button" 
                        size="icon" 
                        variant="ghost" 
                        className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7"
                        onClick={handleUseLocation}
                      >
                        <LocateFixed className="h-4 w-4" />
                        <span className="sr-only">Use my location</span>
                      </Button>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="destination"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center gap-2"><MapPin className="text-muted-foreground" /> Destination</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter destination" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
          <CardFooter className="flex-col items-stretch">
            <Button type="submit" disabled={loading} className="w-full bg-primary hover:bg-primary/90">
              {loading ? <Loader2 className="animate-spin" /> : 'Calculate Ride'}
              {!loading && <ArrowRight />}
            </Button>
          </CardFooter>
        </form>
      </Form>
      {error && (
         <div className="p-6 pt-0">
            <Alert variant="destructive">
                <AlertTitle>Error</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
            </Alert>
         </div>
      )}
      {result && (
        <div className="p-6 pt-0">
          <Separator className="my-4"/>
          <h3 className="mb-4 text-lg font-semibold font-headline">Your Optimized Ride</h3>
          <div className="space-y-4">
            <Card>
                <CardContent className="p-4 space-y-3">
                    <div className="flex justify-between items-center">
                        <div className="flex items-center gap-2 text-muted-foreground">
                            <DollarSign className="h-5 w-5" />
                            <span className="font-medium">Estimated Fare</span>
                        </div>
                        <span className="font-bold text-lg text-primary">${result.fare.toFixed(2)}</span>
                    </div>
                     <div className="flex justify-between items-center">
                        <div className="flex items-center gap-2 text-muted-foreground">
                            <Milestone className="h-5 w-5" />
                            <span className="font-medium">Distance</span>
                        </div>
                        <span className="font-semibold">{result.distance}</span>
                    </div>
                     <div className="flex justify-between items-center">
                        <div className="flex items-center gap-2 text-muted-foreground">
                            <Clock className="h-5 w-5" />
                            <span className="font-medium">Duration</span>
                        </div>
                        <span className="font-semibold">{result.duration}</span>
                    </div>
                </CardContent>
            </Card>

            <Alert className="border-accent">
                <Wand2 className="h-4 w-4" />
                <AlertTitle className="text-accent">AI Fare Calculation</AlertTitle>
                <AlertDescription>{result.reasoning}</AlertDescription>
            </Alert>
            
            <Card>
                <CardHeader className="pb-2">
                    <CardTitle className="text-base flex items-center gap-2">
                        <Route className="h-5 w-5" />
                        Suggested Route
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-sm text-muted-foreground">{result.routeSuggestion}</p>
                </CardContent>
            </Card>

            <Button className="w-full" onClick={() => setIsPaymentDialogOpen(true)}>
                Proceed to Payment
            </Button>
            <Dialog open={isPaymentDialogOpen} onOpenChange={setIsPaymentDialogOpen}>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>Complete Your Payment</DialogTitle>
                  <DialogDescription>
                    You need to pay <span className="font-bold text-primary">${result.fare.toFixed(2)}</span>. Please use the portal below.
                  </DialogDescription>
                </DialogHeader>
                <div className="py-4">
                    <div className="aspect-video w-full rounded-md overflow-hidden border">
                        <iframe 
                            width="100%" 
                            height="100%" 
                            src="https://store.pesapal.com/embed-code?pageUrl=https://store.pesapal.com/hybridnydash" 
                            frameBorder="0" 
                            allowFullScreen
                            title="Pesapal Payment Portal">
                        </iframe>
                    </div>
                    <p className="text-xs text-muted-foreground mt-2 text-center">Note: This is a demonstration. The amount is not dynamically passed to the payment portal.</p>
                </div>
                <DialogFooter className="sm:justify-between flex-col-reverse sm:flex-row gap-2">
                  <Button type="button" variant="secondary" onClick={() => setIsPaymentDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="button" onClick={() => {
                      handleBookRide(result.fare);
                      setIsPaymentDialogOpen(false);
                  }}>
                    I have paid, book my ride
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
        </div>
        </div>
      )}
    </Card>
  );
}
