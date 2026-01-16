'use client';

import { useState, useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { MapPin, ArrowRight, Loader2, Car, Users, Zap, LocateFixed } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { suggestRideOptions, SuggestRideOptionsOutput } from '@/ai/flows/suggest-ride-options';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Separator } from '../ui/separator';
import { useUser, useFirestore, addDocumentNonBlocking } from '@/firebase';
import { collection } from 'firebase/firestore';
import { toast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';

const formSchema = z.object({
  pickup: z.string().min(1, 'Pickup location is required.'),
  destination: z.string().min(1, 'Destination is required.'),
});

type RideOption = {
  name: string;
  description: string;
  price: string;
  eta: string;
  icon: React.ElementType;
};

const rideDetails: Record<string, Omit<RideOption, 'name'>> = {
  'Standard': { description: 'Affordable, everyday rides', price: '$15-20', eta: '10 min', icon: Car },
  'Shared': { description: 'Share with others, save money', price: '$10-14', eta: '15 min', icon: Users },
  'Express': { description: 'Get there faster, no detours', price: '$22-28', eta: '8 min', icon: Zap },
  'Luxury': { description: 'Premium cars, top drivers', price: '$35-45', eta: '12 min', icon: Car },
};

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
  const [result, setResult] = useState<SuggestRideOptionsOutput | null>(null);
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
          // For simplicity, we'll just set the input to "Current Location"
          // A real app would use a geocoding service to get an address.
          form.setValue('pickup', 'Current Location');
          toast({
            title: "Location Found",
            description: "Your current location has been set as the pickup point.",
          });
        },
        (error) => {
          console.error("Geolocation error:", error);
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
      const output = await suggestRideOptions({
        pickup: values.pickup,
        destination: values.destination,
        currentDemand: 'High', // Mocked value
      });
      setResult(output);
    } catch (e) {
      setError('Failed to get ride suggestions. Please try again.');
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  const getRideOptionDetails = (optionName: string): RideOption => {
    const key = Object.keys(rideDetails).find(k => optionName.toLowerCase().includes(k.toLowerCase())) || 'Standard';
    return {
        name: optionName,
        ...rideDetails[key]
    };
  }

  const handleBookRide = (option: RideOption) => {
    if (!user || !firestore) {
      toast({ variant: 'destructive', title: 'Please log in to book a ride.' });
      return;
    }

    const pickup = form.getValues('pickup');
    const destination = form.getValues('destination');

    const fareString = option.price.split('-')[0].replace('$', '');
    const fare = parseFloat(fareString);

    const newRide = {
      riderId: user.uid,
      pickupLocation: pickup,
      dropoffLocation: destination,
      requestTime: new Date().toISOString(),
      status: 'requested' as const,
      fare: isNaN(fare) ? 20 : fare, // default fare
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
              {loading ? <Loader2 className="animate-spin" /> : 'Find a Ride'}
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
          <h3 className="mb-4 text-lg font-semibold font-headline">Suggested Rides</h3>
          <div className="space-y-4">
            {result.rideOptions.map((option) => {
                const details = getRideOptionDetails(option);
                return (
                    <button key={details.name} className="w-full text-left" onClick={() => handleBookRide(details)}>
                        <Card className="hover:border-primary hover:bg-secondary transition-colors">
                            <CardContent className="p-4 flex items-center gap-4">
                                <details.icon className="h-8 w-8 text-primary" />
                                <div className="flex-grow">
                                    <p className="font-bold">{details.name}</p>
                                    <p className="text-sm text-muted-foreground">{details.description}</p>
                                </div>
                                <div className="text-right">
                                    <p className="font-bold">{details.price}</p>
                                    <p className="text-sm text-muted-foreground">{details.eta}</p>
                                </div>
                            </CardContent>
                        </Card>
                    </button>
                )
            })}
          </div>
          <Alert className="mt-4 border-accent">
            <AlertTitle className="text-accent">AI Recommendation</AlertTitle>
            <AlertDescription>{result.reasoning}</AlertDescription>
          </Alert>
        </div>
      )}
    </Card>
  );
}
